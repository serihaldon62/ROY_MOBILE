import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { videoId, platform, caption, hashtags, adAccountId } = await req.json();

    if (!videoId || !platform || !adAccountId) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Not authenticated" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get video details
    const { data: video, error: videoError } = await supabase
      .from("social_content_videos")
      .select("*")
      .eq("id", videoId)
      .single();

    if (videoError || !video) {
      return new Response(
        JSON.stringify({ error: "Video not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get ad account with access token
    const { data: adAccount, error: accountError } = await supabase
      .from("social_ad_accounts")
      .select("*")
      .eq("id", adAccountId)
      .single();

    if (accountError || !adAccount) {
      return new Response(
        JSON.stringify({ error: "Ad account not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Format caption with hashtags
    let fullCaption = caption || video.title;
    if (hashtags && hashtags.length > 0) {
      fullCaption += "\n\n" + hashtags.map((tag: string) => `#${tag.replace(/^#/, '')}`).join(" ");
    }

    // Post to Meta (Facebook/Instagram)
    // For Instagram, we need to use the Instagram Graph API
    // For Facebook, we use the Graph API for Pages
    
    if (platform === 'instagram') {
      // Instagram requires video to be hosted on a public URL
      // First, create a media container
      const containerResponse = await fetch(
        `https://graph.facebook.com/v18.0/${adAccount.account_id}/media`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            access_token: adAccount.access_token,
            media_type: "VIDEO",
            video_url: video.video_url,
            caption: fullCaption,
          }),
        }
      );

      const containerData = await containerResponse.json();

      if (containerData.error) {
        console.error("Instagram container error:", containerData.error);
        return new Response(
          JSON.stringify({ error: containerData.error.message || "Failed to create Instagram post" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Publish the container
      const publishResponse = await fetch(
        `https://graph.facebook.com/v18.0/${adAccount.account_id}/media_publish`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            access_token: adAccount.access_token,
            creation_id: containerData.id,
          }),
        }
      );

      const publishData = await publishResponse.json();

      if (publishData.error) {
        console.error("Instagram publish error:", publishData.error);
        return new Response(
          JSON.stringify({ error: publishData.error.message || "Failed to publish Instagram post" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          platform,
          post_id: publishData.id,
          message: "Successfully posted to Instagram!"
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );

    } else if (platform === 'facebook') {
      // Post video to Facebook Page
      const response = await fetch(
        `https://graph.facebook.com/v18.0/${adAccount.account_id}/videos`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            access_token: adAccount.access_token,
            file_url: video.video_url,
            description: fullCaption,
          }),
        }
      );

      const data = await response.json();

      if (data.error) {
        console.error("Facebook post error:", data.error);
        return new Response(
          JSON.stringify({ error: data.error.message || "Failed to post to Facebook" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          platform,
          post_id: data.id,
          message: "Successfully posted to Facebook!"
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Unsupported platform" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: unknown) {
    console.error("Error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
