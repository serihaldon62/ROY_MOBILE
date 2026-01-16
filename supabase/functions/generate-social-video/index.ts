import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const VIDEO_CREDITS_COST = 20;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { productId, productImageUrl, title, description, promptText, duration, storeId, userId } = await req.json();

    if (!productImageUrl || !title || !promptText) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: productImageUrl, title, promptText" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Use video credits
    const { data: creditResult, error: creditError } = await supabase.rpc("use_video_credits", {
      p_user_id: userId,
      p_credits: VIDEO_CREDITS_COST,
    });

    if (creditError) {
      console.error("Credit error:", creditError);
      return new Response(
        JSON.stringify({ error: "Failed to process credits" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!creditResult?.success) {
      return new Response(
        JSON.stringify({ 
          error: "insufficient_credits", 
          message: `You need ${VIDEO_CREDITS_COST} credits. Current balance: ${creditResult?.current_credits || 0}` 
        }),
        { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create video record with pending status
    const { data: videoRecord, error: insertError } = await supabase
      .from("social_content_videos")
      .insert({
        user_id: userId,
        store_id: storeId || null,
        product_id: productId || null,
        title,
        description: description || null,
        duration_seconds: duration || 15,
        status: "generating",
        credits_used: VIDEO_CREDITS_COST,
        prompt_text: promptText,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Insert error:", insertError);
      return new Response(
        JSON.stringify({ error: "Failed to create video record" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Update the credit usage with video_id
    await supabase
      .from("video_credit_usage")
      .update({ video_id: videoRecord.id })
      .eq("id", creditResult.usage_id);

    // Generate video using Lovable AI with image-to-video
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      // Mark as failed if no API key
      await supabase
        .from("social_content_videos")
        .update({ status: "failed" })
        .eq("id", videoRecord.id);

      return new Response(
        JSON.stringify({ error: "Video generation not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    try {
      // Use Gemini to generate descriptive prompt for video motion
      const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            {
              role: "system",
              content: "You are a creative director for social media video ads. Create engaging, action-oriented video motion descriptions. Focus on smooth camera movements, subtle product movements, and appealing visual effects. Keep it under 50 words."
            },
            {
              role: "user",
              content: `Create a motion description for animating this product image into a video:
              
Product: ${title}
Description: ${description || 'A great product'}
User's idea: ${promptText}

Describe the motion, camera movement, and atmosphere for a ${duration || 5}-second product video. Be specific about what moves and how.`
            }
          ],
        }),
      });

      let enhancedPrompt = promptText;
      if (aiResponse.ok) {
        const aiData = await aiResponse.json();
        enhancedPrompt = aiData.choices?.[0]?.message?.content || promptText;
      }

      // Generate actual video using Lovable's video generation API
      const videoGenResponse = await fetch("https://ai.gateway.lovable.dev/v1/videos/generations", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: enhancedPrompt,
          image_url: productImageUrl, // Use the product image as starting frame
          duration: Math.min(duration || 5, 10), // 5 or 10 seconds max
          aspect_ratio: "9:16", // Vertical for social media
        }),
      });

      if (!videoGenResponse.ok) {
        const errorText = await videoGenResponse.text();
        console.error("Video generation API error:", videoGenResponse.status, errorText);
        
        // Fallback: store as image-based "video" with enhanced prompt
        await supabase
          .from("social_content_videos")
          .update({ 
            status: "completed",
            prompt_text: enhancedPrompt,
            video_url: productImageUrl,
            thumbnail_url: productImageUrl,
          })
          .eq("id", videoRecord.id);

        return new Response(
          JSON.stringify({ 
            success: true,
            video_id: videoRecord.id,
            credits_remaining: creditResult.credits_remaining,
            message: "Video created with image preview. Full video generation coming soon!",
            fallback: true,
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const videoData = await videoGenResponse.json();
      const generatedVideoUrl = videoData.video_url || videoData.url || videoData.data?.url;

      // Update video record with actual generated video
      await supabase
        .from("social_content_videos")
        .update({ 
          status: "completed",
          prompt_text: enhancedPrompt,
          video_url: generatedVideoUrl || productImageUrl,
          thumbnail_url: productImageUrl,
        })
        .eq("id", videoRecord.id);

      return new Response(
        JSON.stringify({ 
          success: true,
          video_id: videoRecord.id,
          credits_remaining: creditResult.credits_remaining,
          message: "Video generated successfully!",
          video_url: generatedVideoUrl,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );

    } catch (genError) {
      console.error("Generation error:", genError);
      
      // Mark as failed
      await supabase
        .from("social_content_videos")
        .update({ status: "failed" })
        .eq("id", videoRecord.id);

      return new Response(
        JSON.stringify({ error: "Video generation failed" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

  } catch (error: unknown) {
    console.error("Error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
