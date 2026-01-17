import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const VIDEO_CREDITS_COST = 20;
const RUNWAY_API_URL = "https://api.dev.runwayml.com/v1";
const RUNWAY_API_VERSION = "2024-11-06";

interface RunwayTask {
  id: string;
  status: "PENDING" | "RUNNING" | "SUCCEEDED" | "FAILED" | "CANCELLED";
  output?: string[];
  failure?: string;
  failureCode?: string;
}

async function getUserRunwayApiKey(supabase: any, userId: string): Promise<string | null> {
  const { data, error } = await supabase
    .from("user_settings")
    .select("runway_api_key")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Error fetching user settings:", error);
    return null;
  }

  return data?.runway_api_key || null;
}

async function createRunwayTask(
  apiKey: string,
  imageUrl: string,
  promptText: string,
  duration: number
): Promise<string> {
  const response = await fetch(`${RUNWAY_API_URL}/image_to_video`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
      "X-Runway-Version": RUNWAY_API_VERSION,
    },
    body: JSON.stringify({
      model: "gen4_turbo",
      promptImage: imageUrl,
      promptText: promptText,
      duration: duration <= 5 ? 5 : 10,
      ratio: "720:1280", // Vertical for social media (9:16)
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Runway API error:", response.status, errorText);
    throw new Error(`Runway API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  return data.id;
}

async function pollRunwayTask(apiKey: string, taskId: string): Promise<RunwayTask> {
  const maxAttempts = 60; // 5 minutes max (5 seconds * 60)
  let attempts = 0;

  while (attempts < maxAttempts) {
    const response = await fetch(`${RUNWAY_API_URL}/tasks/${taskId}`, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "X-Runway-Version": RUNWAY_API_VERSION,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to get task status: ${response.status} - ${errorText}`);
    }

    const task: RunwayTask = await response.json();
    console.log(`Task ${taskId} status: ${task.status}`);

    if (task.status === "SUCCEEDED") {
      return task;
    } else if (task.status === "FAILED" || task.status === "CANCELLED") {
      throw new Error(`Task failed: ${task.failure || task.failureCode || "Unknown error"}`);
    }

    // Wait 5 seconds before polling again
    await new Promise((resolve) => setTimeout(resolve, 5000));
    attempts++;
  }

  throw new Error("Task timed out after 5 minutes");
}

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

    // Check for Runway API key - first user's own key, then system key
    const userRunwayApiKey = await getUserRunwayApiKey(supabase, userId);
    const SYSTEM_RUNWAY_API_KEY = Deno.env.get("RUNWAY_API_KEY");
    const RUNWAY_API_KEY = userRunwayApiKey || SYSTEM_RUNWAY_API_KEY;
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    console.log(`Using ${userRunwayApiKey ? "user's" : "system"} Runway API key`);

    if (!RUNWAY_API_KEY) {
      console.log("No Runway API key configured, falling back to image-based preview");
      
      // Use Gemini to generate enhanced prompt for the preview
      let enhancedPrompt = promptText;
      if (LOVABLE_API_KEY) {
        try {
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
                  content: `Create a motion description for animating this product image into a video:\n\nProduct: ${title}\nDescription: ${description || 'A great product'}\nUser's idea: ${promptText}\n\nDescribe the motion, camera movement, and atmosphere for a ${duration || 5}-second product video.`
                }
              ],
            }),
          });

          if (aiResponse.ok) {
            const aiData = await aiResponse.json();
            enhancedPrompt = aiData.choices?.[0]?.message?.content || promptText;
          }
        } catch (e) {
          console.error("AI prompt enhancement error:", e);
        }
      }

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
          message: "Video created with AI-enhanced image preview. Add your Runway API Key in Settings for full video generation.",
          fallback: true,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Generate video using Runway ML
    try {
      console.log("Starting Runway ML video generation...");
      
      // Enhance the prompt with AI
      let enhancedPrompt = promptText;
      if (LOVABLE_API_KEY) {
        try {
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
                  content: "You are a creative director for Runway ML video generation. Create concise, cinematic motion descriptions that work well with AI video generation. Focus on: camera movements (pan, zoom, orbit), lighting changes, subtle product animations, and atmospheric effects. Keep descriptions under 400 characters for best results."
                },
                {
                  role: "user",
                  content: `Create a video motion prompt for this product:\n\nProduct: ${title}\nDescription: ${description || 'A featured product'}\nUser's concept: ${promptText}\n\nGenerate a Runway-optimized prompt describing motion and atmosphere.`
                }
              ],
            }),
          });

          if (aiResponse.ok) {
            const aiData = await aiResponse.json();
            const aiPrompt = aiData.choices?.[0]?.message?.content;
            if (aiPrompt && aiPrompt.length <= 512) {
              enhancedPrompt = aiPrompt;
            } else if (aiPrompt) {
              enhancedPrompt = aiPrompt.substring(0, 500);
            }
          }
        } catch (e) {
          console.error("AI prompt enhancement error:", e);
        }
      }

      console.log("Enhanced prompt:", enhancedPrompt);

      // Create Runway task
      const taskId = await createRunwayTask(
        RUNWAY_API_KEY,
        productImageUrl,
        enhancedPrompt,
        duration || 5
      );

      console.log("Runway task created:", taskId);

      // Poll for task completion
      const completedTask = await pollRunwayTask(RUNWAY_API_KEY, taskId);

      if (!completedTask.output || completedTask.output.length === 0) {
        throw new Error("No video output from Runway");
      }

      const videoUrl = completedTask.output[0];
      console.log("Video generated:", videoUrl);

      // Update video record with the generated video
      await supabase
        .from("social_content_videos")
        .update({ 
          status: "completed",
          prompt_text: enhancedPrompt,
          video_url: videoUrl,
          thumbnail_url: productImageUrl,
        })
        .eq("id", videoRecord.id);

      return new Response(
        JSON.stringify({ 
          success: true,
          video_id: videoRecord.id,
          credits_remaining: creditResult.credits_remaining,
          message: "Video generated successfully with Runway ML!",
          video_url: videoUrl,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );

    } catch (genError) {
      console.error("Runway generation error:", genError);
      
      // Mark as failed
      await supabase
        .from("social_content_videos")
        .update({ status: "failed" })
        .eq("id", videoRecord.id);

      return new Response(
        JSON.stringify({ 
          error: "Video generation failed", 
          details: genError instanceof Error ? genError.message : "Unknown error"
        }),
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
