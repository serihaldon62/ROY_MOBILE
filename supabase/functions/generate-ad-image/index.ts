import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AdImageRequest {
  productName: string;
  productDescription?: string;
  storeName: string;
  style: 'minimal' | 'vibrant' | 'luxury' | 'playful' | 'professional';
  format: 'square' | 'landscape' | 'story';
  includeText?: boolean;
  overlayText?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const requestBody: AdImageRequest = await req.json();
    const { productName, productDescription, storeName, style, format, overlayText } = requestBody;

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    // Determine dimensions based on format
    const dimensions = {
      square: { width: 1080, height: 1080 },
      landscape: { width: 1200, height: 628 },
      story: { width: 1080, height: 1920 },
    };

    const { width, height } = dimensions[format] || dimensions.square;
    const aspectRatio = format === 'square' ? '1:1' : format === 'landscape' ? '16:9' : '9:16';

    // Style descriptions for prompts
    const styleDescriptions = {
      minimal: 'clean, minimalist, white space, subtle shadows, modern aesthetic',
      vibrant: 'bold colors, dynamic, energetic, eye-catching, high contrast',
      luxury: 'elegant, premium, sophisticated, gold accents, refined',
      playful: 'fun, colorful, playful elements, youthful, creative',
      professional: 'corporate, trustworthy, clean lines, professional photography',
    };

    const prompt = `Create a professional social media advertisement image for ${productName}. 
${productDescription ? `Product: ${productDescription}.` : ''}
Style: ${styleDescriptions[style] || styleDescriptions.professional}.
Format: ${aspectRatio} aspect ratio for ${format === 'story' ? 'Instagram/Facebook Stories' : format === 'landscape' ? 'Facebook feed' : 'Instagram feed'}.
${overlayText ? `Include text overlay: "${overlayText}"` : 'Do not include any text in the image.'}
The image should be high-quality, advertisement-ready, and suitable for Meta platforms.
Focus on the product with an appealing background that enhances the product's appeal.`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash-image-preview',
        messages: [
          { role: 'user', content: prompt }
        ],
        modalities: ['image', 'text'],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded, please try again later' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'AI credits exhausted, please add more credits' }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const imageData = aiResponse.choices?.[0]?.message?.images?.[0]?.image_url?.url;

    if (!imageData) {
      throw new Error('No image generated');
    }

    // Return base64 image data
    return new Response(JSON.stringify({ 
      imageUrl: imageData,
      format,
      dimensions: { width, height },
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error generating ad image:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Failed to generate ad image' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
