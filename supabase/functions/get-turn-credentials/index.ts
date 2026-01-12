import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get TURN credentials from environment (Metered, Twilio, or Cloudflare)
    const TURN_SERVER_URL = Deno.env.get("TURN_SERVER_URL");
    const TURN_USERNAME = Deno.env.get("TURN_USERNAME");
    const TURN_CREDENTIAL = Deno.env.get("TURN_CREDENTIAL");

    // Default ICE servers (always include Google STUN)
    const iceServers: RTCIceServer[] = [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
    ];

    // Add TURN server if configured
    if (TURN_SERVER_URL && TURN_USERNAME && TURN_CREDENTIAL) {
      iceServers.push({
        urls: TURN_SERVER_URL,
        username: TURN_USERNAME,
        credential: TURN_CREDENTIAL,
      });
    } else {
      // Use free Metered TURN as fallback (limited but works for testing)
      // In production, configure your own TURN server via secrets
      console.log("No TURN credentials configured, using STUN only (may fail on some networks)");
    }

    return new Response(
      JSON.stringify({ iceServers }),
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200 
      }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Error getting TURN credentials:", error);
    return new Response(
      JSON.stringify({ error: message }),
      { 
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 500 
      }
    );
  }
});

interface RTCIceServer {
  urls: string | string[];
  username?: string;
  credential?: string;
}
