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

interface ImportRequest {
  storeId: string;
  platform: 'instagram' | 'facebook';
  media: MediaItem[];
  importAs: 'products' | 'reels' | 'both';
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

    const { storeId, platform, media, importAs }: ImportRequest = await req.json();

    if (!storeId || !platform || !media || !importAs) {
      throw new Error('Missing required parameters');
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

    // Verify store ownership
    const { data: store, error: storeError } = await supabase
      .from('stores')
      .select('id, user_id')
      .eq('id', storeId)
      .eq('user_id', user.id)
      .single();

    if (storeError || !store) {
      throw new Error('Store not found or unauthorized');
    }

    let productsCreated = 0;
    let reelsCreated = 0;
    const errors: string[] = [];

    for (const item of media) {
      try {
        // Import as product (images only, or video thumbnail)
        if ((importAs === 'products' || importAs === 'both') && 
            (item.media_type === 'IMAGE' || item.media_type === 'CAROUSEL_ALBUM')) {
          const productName = extractProductName(item.caption) || `Imported from ${platform}`;
          const productDescription = item.caption || `Imported from ${platform} on ${new Date().toLocaleDateString()}`;

          const { error: productError } = await supabase
            .from('products')
            .insert({
              store_id: storeId,
              name: productName.slice(0, 100),
              description: productDescription.slice(0, 500),
              price: 0, // User will set price later
              images: [item.media_url],
              is_active: false, // Start as draft
              inventory_quantity: 1,
            });

          if (productError) {
            console.error('Failed to create product:', productError);
            errors.push(`Failed to import image ${item.id}: ${productError.message}`);
          } else {
            productsCreated++;
          }
        }

        // Import as reel (videos only)
        if ((importAs === 'reels' || importAs === 'both') && item.media_type === 'VIDEO') {
          const reelTitle = extractProductName(item.caption) || `${platform} Video`;
          
          const { error: reelError } = await supabase
            .from('store_reels')
            .insert({
              store_id: storeId,
              title: reelTitle.slice(0, 100),
              description: item.caption?.slice(0, 500),
              video_url: item.media_url,
              thumbnail_url: item.thumbnail_url,
              is_active: false, // Pending moderation
              moderation_status: 'pending',
            });

          if (reelError) {
            console.error('Failed to create reel:', reelError);
            errors.push(`Failed to import video ${item.id}: ${reelError.message}`);
          } else {
            reelsCreated++;
          }
        }
      } catch (itemError: unknown) {
        console.error(`Error processing item ${item.id}:`, itemError);
        const itemErrorMessage = itemError instanceof Error ? itemError.message : 'Unknown error';
        errors.push(`Error with item ${item.id}: ${itemErrorMessage}`);
      }
    }

    // Create migration request record
    await supabase
      .from('migration_requests')
      .insert({
        user_id: user.id,
        store_id: storeId,
        request_type: platform,
        status: 'completed',
        payment_status: 'free',
        payment_amount: 0,
        admin_notes: JSON.stringify({
          products_created: productsCreated,
          reels_created: reelsCreated,
          total_media: media.length,
          import_type: importAs,
          errors: errors.slice(0, 10),
        }),
      });

    console.log(`Import complete: ${productsCreated} products, ${reelsCreated} reels from ${platform}`);

    return new Response(
      JSON.stringify({
        success: true,
        products_created: productsCreated,
        reels_created: reelsCreated,
        errors: errors.length > 0 ? errors.slice(0, 5) : undefined,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Import social media error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    );
  }
});

function extractProductName(caption?: string): string {
  if (!caption) return '';
  
  // Try to extract a product name from the caption
  // Usually the first line or sentence is the product name
  const lines = caption.split('\n').filter(line => line.trim());
  const firstLine = lines[0] || '';
  
  // Remove hashtags and mentions
  let name = firstLine
    .replace(/#\w+/g, '')
    .replace(/@\w+/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  // If too long, truncate at first sentence or 60 chars
  if (name.length > 60) {
    const sentenceEnd = name.search(/[.!?]/);
    if (sentenceEnd > 10 && sentenceEnd < 60) {
      name = name.slice(0, sentenceEnd);
    } else {
      name = name.slice(0, 57) + '...';
    }
  }

  return name;
}
