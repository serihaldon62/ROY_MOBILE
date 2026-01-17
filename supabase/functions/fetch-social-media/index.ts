import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface MediaItem {
  id: string;
  media_type: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM';
  media_url: string;
  thumbnail_url?: string;
  caption?: string;
  timestamp: string;
  permalink?: string;
}

interface FetchedMedia {
  profile: {
    name: string;
    username: string;
    bio?: string;
    profile_picture_url?: string;
    followers_count?: number;
  };
  media: MediaItem[];
  platform: 'instagram' | 'facebook';
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('Missing authorization header');
    }

    const { platform, adAccountId, limit = 50 } = await req.json();

    if (!platform || !adAccountId) {
      throw new Error('Missing required parameters: platform and adAccountId');
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Get the user from the JWT
    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error: userError } = await supabase.auth.getUser(token);
    
    if (userError || !user) {
      throw new Error('Invalid user token');
    }

    // Get the ad account with access token
    const { data: adAccount, error: accountError } = await supabase
      .from('social_ad_accounts')
      .select('*')
      .eq('id', adAccountId)
      .eq('user_id', user.id)
      .single();

    if (accountError || !adAccount) {
      throw new Error('Ad account not found or unauthorized');
    }

    const accessToken = adAccount.access_token;
    let result: FetchedMedia;

    if (platform === 'instagram') {
      result = await fetchInstagramMedia(accessToken, limit);
    } else if (platform === 'facebook') {
      result = await fetchFacebookMedia(accessToken, limit);
    } else {
      throw new Error('Unsupported platform. Use "instagram" or "facebook"');
    }

    console.log(`Fetched ${result.media.length} media items from ${platform}`);

    return new Response(
      JSON.stringify({
        success: true,
        ...result
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Fetch social media error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    );
  }
});

async function fetchInstagramMedia(accessToken: string, limit: number): Promise<FetchedMedia> {
  // First, get Instagram Business Account ID from Facebook Pages
  const pagesResponse = await fetch(
    `https://graph.facebook.com/v18.0/me/accounts?access_token=${accessToken}&fields=id,name,instagram_business_account`
  );

  if (!pagesResponse.ok) {
    const error = await pagesResponse.text();
    console.error('Failed to get Facebook pages:', error);
    throw new Error('Failed to get connected Facebook pages');
  }

  const pagesData = await pagesResponse.json();
  const pageWithInstagram = pagesData.data?.find((page: any) => page.instagram_business_account);

  if (!pageWithInstagram) {
    throw new Error('No Instagram Business Account connected to your Facebook pages');
  }

  const instagramAccountId = pageWithInstagram.instagram_business_account.id;

  // Fetch Instagram profile info
  const profileResponse = await fetch(
    `https://graph.facebook.com/v18.0/${instagramAccountId}?` +
    `access_token=${accessToken}&` +
    `fields=id,username,name,biography,profile_picture_url,followers_count,media_count`
  );

  if (!profileResponse.ok) {
    throw new Error('Failed to fetch Instagram profile');
  }

  const profileData = await profileResponse.json();

  // Fetch media
  const mediaResponse = await fetch(
    `https://graph.facebook.com/v18.0/${instagramAccountId}/media?` +
    `access_token=${accessToken}&` +
    `fields=id,media_type,media_url,thumbnail_url,caption,timestamp,permalink&` +
    `limit=${limit}`
  );

  if (!mediaResponse.ok) {
    throw new Error('Failed to fetch Instagram media');
  }

  const mediaData = await mediaResponse.json();

  return {
    profile: {
      name: profileData.name || profileData.username,
      username: profileData.username,
      bio: profileData.biography,
      profile_picture_url: profileData.profile_picture_url,
      followers_count: profileData.followers_count,
    },
    media: (mediaData.data || []).map((item: any) => ({
      id: item.id,
      media_type: item.media_type,
      media_url: item.media_url,
      thumbnail_url: item.thumbnail_url,
      caption: item.caption,
      timestamp: item.timestamp,
      permalink: item.permalink,
    })),
    platform: 'instagram',
  };
}

async function fetchFacebookMedia(accessToken: string, limit: number): Promise<FetchedMedia> {
  // Get user's Facebook pages
  const pagesResponse = await fetch(
    `https://graph.facebook.com/v18.0/me/accounts?access_token=${accessToken}&fields=id,name,picture,fan_count`
  );

  if (!pagesResponse.ok) {
    throw new Error('Failed to get Facebook pages');
  }

  const pagesData = await pagesResponse.json();
  const page = pagesData.data?.[0];

  if (!page) {
    throw new Error('No Facebook pages found');
  }

  // Get page access token for fetching page content
  const pageTokenResponse = await fetch(
    `https://graph.facebook.com/v18.0/${page.id}?access_token=${accessToken}&fields=access_token`
  );

  const pageTokenData = await pageTokenResponse.json();
  const pageAccessToken = pageTokenData.access_token || accessToken;

  // Fetch page photos
  const photosResponse = await fetch(
    `https://graph.facebook.com/v18.0/${page.id}/photos?` +
    `access_token=${pageAccessToken}&` +
    `fields=id,images,name,created_time,link&` +
    `type=uploaded&limit=${limit}`
  );

  if (!photosResponse.ok) {
    console.error('Failed to fetch photos:', await photosResponse.text());
  }

  const photosData = await photosResponse.json();

  // Fetch page videos
  const videosResponse = await fetch(
    `https://graph.facebook.com/v18.0/${page.id}/videos?` +
    `access_token=${pageAccessToken}&` +
    `fields=id,source,title,description,created_time,thumbnails,permalink_url&` +
    `limit=${limit}`
  );

  if (!videosResponse.ok) {
    console.error('Failed to fetch videos:', await videosResponse.text());
  }

  const videosData = await videosResponse.json();

  // Combine photos and videos
  const media: MediaItem[] = [];

  // Add photos
  for (const photo of (photosData.data || [])) {
    const largestImage = photo.images?.reduce((prev: any, curr: any) => 
      (prev.width > curr.width) ? prev : curr
    , photo.images[0]);

    media.push({
      id: photo.id,
      media_type: 'IMAGE',
      media_url: largestImage?.source || '',
      caption: photo.name,
      timestamp: photo.created_time,
      permalink: photo.link,
    });
  }

  // Add videos
  for (const video of (videosData.data || [])) {
    media.push({
      id: video.id,
      media_type: 'VIDEO',
      media_url: video.source || '',
      thumbnail_url: video.thumbnails?.data?.[0]?.uri,
      caption: video.title || video.description,
      timestamp: video.created_time,
      permalink: video.permalink_url,
    });
  }

  // Sort by timestamp
  media.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return {
    profile: {
      name: page.name,
      username: page.id,
      profile_picture_url: page.picture?.data?.url,
      followers_count: page.fan_count,
    },
    media: media.slice(0, limit),
    platform: 'facebook',
  };
}
