import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ScrapedMedia {
  id: string;
  media_type: 'IMAGE' | 'VIDEO';
  media_url: string;
  thumbnail_url?: string;
  caption?: string;
}

interface ScrapeResult {
  profile: {
    name: string;
    username: string;
    bio?: string;
    profile_picture_url?: string;
    followers_count?: string;
  };
  media: ScrapedMedia[];
  platform: 'instagram' | 'facebook';
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { url } = await req.json();

    if (!url) {
      throw new Error('URL is required');
    }

    const apiKey = Deno.env.get('FIRECRAWL_API_KEY');
    if (!apiKey) {
      throw new Error('Firecrawl not configured. Please connect the Firecrawl connector in Settings.');
    }

    // Determine platform from URL
    const platform = detectPlatform(url);
    if (!platform) {
      throw new Error('Please provide a valid Instagram or Facebook page URL');
    }

    console.log(`Scraping ${platform} page:`, url);

    // First, scrape the main page for profile info
    const profileData = await scrapeWithFirecrawl(apiKey, url, ['markdown', 'links', 'html']);
    
    if (!profileData.success) {
      throw new Error(profileData.error || 'Failed to scrape page');
    }

    // Extract profile information
    const profile = extractProfile(profileData.data, platform, url);

    // Extract media from the page
    const media = extractMedia(profileData.data, platform);

    console.log(`Found profile: ${profile.name}, ${media.length} media items`);

    return new Response(
      JSON.stringify({
        success: true,
        profile,
        media,
        platform,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Scrape error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    );
  }
});

function detectPlatform(url: string): 'instagram' | 'facebook' | null {
  const lowerUrl = url.toLowerCase();
  if (lowerUrl.includes('instagram.com') || lowerUrl.includes('instagr.am')) {
    return 'instagram';
  }
  if (lowerUrl.includes('facebook.com') || lowerUrl.includes('fb.com')) {
    return 'facebook';
  }
  return null;
}

async function scrapeWithFirecrawl(
  apiKey: string, 
  url: string, 
  formats: string[]
): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    const response = await fetch('https://api.firecrawl.dev/v1/scrape', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url,
        formats,
        onlyMainContent: false,
        waitFor: 3000, // Wait for dynamic content
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.error || 'Scrape failed' };
    }

    return { success: true, data: data.data || data };
  } catch (error) {
    console.error('Firecrawl error:', error);
    return { success: false, error: 'Failed to connect to scraping service' };
  }
}

function extractProfile(data: any, platform: string, originalUrl: string): ScrapeResult['profile'] {
  const markdown = data?.markdown || '';
  const html = data?.html || '';
  const metadata = data?.metadata || {};

  // Try to extract from metadata first
  let name = metadata.title?.split(' | ')[0] || 
             metadata.title?.split(' - ')[0] || 
             metadata['og:title'] || 
             'Unknown';

  // Extract username from URL
  let username = '';
  try {
    const urlObj = new URL(originalUrl);
    const pathParts = urlObj.pathname.split('/').filter(Boolean);
    username = pathParts[0] || '';
  } catch {
    username = 'unknown';
  }

  // Try to extract bio from metadata or content
  let bio = metadata.description || metadata['og:description'] || '';
  
  // Extract profile picture from og:image or content
  let profile_picture_url = metadata['og:image'] || metadata.image || '';

  // Try to extract follower count from markdown/html
  let followers_count = '';
  const followerMatch = markdown.match(/(\d+(?:[,\.]\d+)?[KMB]?)\s*(?:followers|Followers)/i) ||
                        html.match(/(\d+(?:[,\.]\d+)?[KMB]?)\s*(?:followers|Followers)/i);
  if (followerMatch) {
    followers_count = followerMatch[1];
  }

  return {
    name: name.trim(),
    username: username.replace('@', ''),
    bio: bio.slice(0, 300),
    profile_picture_url,
    followers_count,
  };
}

function extractMedia(data: any, platform: string): ScrapedMedia[] {
  const html = data?.html || '';
  const links = data?.links || [];
  const media: ScrapedMedia[] = [];
  const seenUrls = new Set<string>();

  // Extract image URLs from HTML
  const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
  let match;
  while ((match = imgRegex.exec(html)) !== null) {
    const src = match[1];
    if (isValidMediaUrl(src, platform) && !seenUrls.has(src)) {
      seenUrls.add(src);
      media.push({
        id: generateId(),
        media_type: 'IMAGE',
        media_url: src,
        caption: extractAltText(match[0]),
      });
    }
  }

  // Extract from srcset attributes (higher quality images)
  const srcsetRegex = /srcset=["']([^"']+)["']/gi;
  while ((match = srcsetRegex.exec(html)) !== null) {
    const srcset = match[1];
    const urls = srcset.split(',').map(s => s.trim().split(' ')[0]);
    for (const src of urls) {
      if (isValidMediaUrl(src, platform) && !seenUrls.has(src)) {
        seenUrls.add(src);
        media.push({
          id: generateId(),
          media_type: 'IMAGE',
          media_url: src,
        });
      }
    }
  }

  // Extract video URLs
  const videoRegex = /<video[^>]*>.*?<source[^>]+src=["']([^"']+)["'][^>]*>.*?<\/video>/gis;
  while ((match = videoRegex.exec(html)) !== null) {
    const src = match[1];
    if (!seenUrls.has(src)) {
      seenUrls.add(src);
      media.push({
        id: generateId(),
        media_type: 'VIDEO',
        media_url: src,
      });
    }
  }

  // Extract from data attributes (Instagram/Facebook often use these)
  const dataRegex = /data-src=["']([^"']+)["']/gi;
  while ((match = dataRegex.exec(html)) !== null) {
    const src = match[1];
    if (isValidMediaUrl(src, platform) && !seenUrls.has(src)) {
      seenUrls.add(src);
      media.push({
        id: generateId(),
        media_type: 'IMAGE',
        media_url: src,
      });
    }
  }

  // Extract from links that look like media
  for (const link of links) {
    if (isValidMediaUrl(link, platform) && !seenUrls.has(link)) {
      seenUrls.add(link);
      const isVideo = /\.(mp4|mov|webm|avi)/i.test(link);
      media.push({
        id: generateId(),
        media_type: isVideo ? 'VIDEO' : 'IMAGE',
        media_url: link,
      });
    }
  }

  // Filter out small images, icons, logos (usually < 100px mentioned in URL)
  return media.filter(m => {
    const url = m.media_url.toLowerCase();
    // Skip profile pics, icons, emojis
    if (url.includes('profile') || url.includes('icon') || url.includes('emoji')) {
      return false;
    }
    // Skip tiny images (common patterns)
    if (/[_\-](\d{1,2})x(\d{1,2})[_\-\.]/.test(url)) {
      return false;
    }
    return true;
  }).slice(0, 50); // Limit to 50 items
}

function isValidMediaUrl(url: string, platform: string): boolean {
  if (!url || typeof url !== 'string') return false;
  
  // Skip data URLs, javascript, etc.
  if (url.startsWith('data:') || url.startsWith('javascript:')) return false;
  
  // Must be a valid URL
  try {
    new URL(url.startsWith('//') ? 'https:' + url : url);
  } catch {
    return false;
  }

  // Check for image/video extensions
  const mediaExtensions = /\.(jpg|jpeg|png|gif|webp|mp4|mov|webm)/i;
  const isCdn = /(cdninstagram|fbcdn|scontent|instagram|facebook)/i;
  
  return mediaExtensions.test(url) || isCdn.test(url);
}

function extractAltText(imgTag: string): string | undefined {
  const altMatch = imgTag.match(/alt=["']([^"']+)["']/i);
  return altMatch ? altMatch[1] : undefined;
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}
