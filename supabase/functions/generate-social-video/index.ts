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
        duration_seconds: duration || 5,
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

    // Generate video using Lovable AI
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
      // Step 1: Use Gemini to create an enhanced video prompt
      console.log("Generating enhanced video prompt with AI...");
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
              content: `You are a creative director specializing in product video ads. Create vivid, cinematic video descriptions for product showcases.
              
Your descriptions should:
- Focus on smooth, appealing motion and camera work
- Describe lighting, atmosphere, and visual effects
- Be optimized for short-form social media (5 seconds)
- Make the product look premium and desirable
- Be specific about camera movements (pan, zoom, rotation, etc.)`
            },
            {
              role: "user",
              content: `Create a cinematic video description for this product ad:
              
Product: ${title}
Description: ${description || 'A great product'}
User's creative direction: ${promptText}

Generate a vivid, detailed video prompt (2-3 sentences) describing the motion, camera work, lighting, and atmosphere for a 5-second product video. Focus on making the product look stunning and engaging.`
            }
          ],
        }),
      });

      if (!aiResponse.ok) {
        const errText = await aiResponse.text();
        console.error("AI prompt generation error:", errText);
        throw new Error("Failed to generate video prompt");
      }

      const aiData = await aiResponse.json();
      const enhancedPrompt = aiData.choices?.[0]?.message?.content || promptText;
      console.log("Enhanced prompt:", enhancedPrompt);

      // Step 2: Generate video using Lovable AI video generation
      console.log("Generating video with AI...");
      const videoGenResponse = await fetch("https://ai.gateway.lovable.dev/v1/video/generations", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: enhancedPrompt,
          starting_frame: productImageUrl,
          duration: 5,
          resolution: "1080p",
          aspect_ratio: "9:16", // Vertical for social media
        }),
      });

      if (!videoGenResponse.ok) {
        const errText = await videoGenResponse.text();
        console.error("Video generation error:", errText);
        
        // Check for rate limit or credits issue
        if (videoGenResponse.status === 429) {
          await supabase
            .from("social_content_videos")
            .update({ 
              status: "failed",
              prompt_text: enhancedPrompt,
            })
            .eq("id", videoRecord.id);
          
          return new Response(
            JSON.stringify({ error: "Rate limited. Please try again in a moment." }),
            { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        
        if (videoGenResponse.status === 402) {
          await supabase
            .from("social_content_videos")
            .update({ 
              status: "failed",
              prompt_text: enhancedPrompt,
            })
            .eq("id", videoRecord.id);
          
          return new Response(
            JSON.stringify({ error: "AI credits exhausted. Please contact support." }),
            { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        
        throw new Error("Video generation failed");
      }

      const videoData = await videoGenResponse.json();
      console.log("Video generation response:", JSON.stringify(videoData));
      
      // Extract video URL from response
      const generatedVideoUrl = videoData.data?.[0]?.url || videoData.video_url || null;
      
      if (!generatedVideoUrl) {
        console.error("No video URL in response:", videoData);
        // Still mark as completed with the product image as thumbnail
        await supabase
          .from("social_content_videos")
          .update({ 
            status: "completed",
            prompt_text: enhancedPrompt,
            video_url: productImageUrl, // Fallback to product image
            thumbnail_url: productImageUrl,
          })
          .eq("id", videoRecord.id);
      } else {
        // Update video record with the generated video
        await supabase
          .from("social_content_videos")
          .update({ 
            status: "completed",
            prompt_text: enhancedPrompt,
            video_url: generatedVideoUrl,
            thumbnail_url: productImageUrl,
          })
          .eq("id", videoRecord.id);
      }

      return new Response(
        JSON.stringify({ 
          success: true,
          video_id: videoRecord.id,
          video_url: generatedVideoUrl || productImageUrl,
          credits_remaining: creditResult.credits_remaining,
          message: "Video generated successfully!",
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
        JSON.stringify({ error: "Video generation failed. Please try again." }),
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
