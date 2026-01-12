import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Meditation scripts for each track
const meditationScripts: Record<string, string> = {
  "morning-calm": `
    Welcome to your morning calm session. 
    Take a deep breath in... and slowly exhale.
    Feel the fresh energy of a new day filling your body.
    With each breath, you become more alert, more present, more alive.
    Set your intention for today. What do you want to create?
    You are capable. You are focused. You are ready.
    Breathe in clarity... breathe out doubt.
    Today is full of possibilities waiting for you.
    Carry this calm confidence with you throughout your day.
  `,
  "deep-relaxation": `
    Welcome to deep relaxation.
    Allow yourself to completely let go.
    Feel your body sinking into comfort and peace.
    With each breath, tension melts away.
    Your shoulders drop... your jaw softens... your mind quiets.
    There is nothing to do. Nowhere to be. Just rest.
    You are safe. You are peaceful. You are whole.
    Let this stillness wash over you like gentle waves.
    Rest here in this beautiful calm.
  `,
  "abundance-flow": `
    Welcome to the abundance flow meditation.
    Take a deep breath and open yourself to receive.
    The universe is infinitely abundant, and you are part of it.
    Abundance flows to you easily and effortlessly.
    Feel gratitude for everything you already have.
    Your success helps others succeed. Your wealth creates value.
    I am worthy of abundance. I attract prosperity naturally.
    Opportunities are all around me. I see them clearly.
    I am a magnet for good fortune and positive experiences.
  `,
  "breath-of-life": `
    Welcome to breath of life.
    Your breath is your anchor to the present moment.
    Breathe in deeply through your nose... hold... and release slowly.
    With each breath, you draw in vital energy.
    Feel life force flowing through every cell of your body.
    You are connected to the rhythm of the universe.
    Breathe in strength... breathe out weakness.
    Breathe in peace... breathe out worry.
    Your breath is your power.
  `,
  "gratitude-garden": `
    Welcome to your gratitude garden.
    Close your eyes and think of someone you love.
    Feel the warmth of that connection in your heart.
    Now think of something simple that brought you joy today.
    A smile. A meal. A moment of quiet.
    Gratitude multiplies blessings. What you appreciate, appreciates.
    Thank you for my health. Thank you for this moment.
    Thank you for the journey. Thank you for growth.
    Your life is rich with things to celebrate.
  `,
  "laser-focus": `
    Welcome to laser focus.
    Your mind is a powerful tool, and you control it.
    Breathe in concentration... breathe out distraction.
    Imagine a single point of light in front of you.
    All your attention gathers at this point.
    Distractions fade away. Your purpose becomes crystal clear.
    You accomplish tasks with ease and efficiency.
    Your focus is unwavering. Your productivity is unstoppable.
    Step into your power and create what matters.
  `
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { trackId } = await req.json();
    const ELEVENLABS_API_KEY = Deno.env.get("ELEVENLABS_API_KEY");

    if (!ELEVENLABS_API_KEY) {
      throw new Error("ElevenLabs API key not configured");
    }

    const script = meditationScripts[trackId];
    if (!script) {
      throw new Error(`Unknown track: ${trackId}`);
    }

    // Use a calm, soothing voice - "Lily" is great for meditation
    const voiceId = "pFZP5JQG7iQjIQuC4Bku"; // Lily - calm, soothing voice
    
    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "xi-api-key": ELEVENLABS_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: script.trim(),
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: 0.75,
            similarity_boost: 0.75,
            style: 0.3,
            use_speaker_boost: true,
            speed: 0.85, // Slower for meditation
          },
        }),
      }
    );

    if (!response.ok) {
      const error = await response.text();
      console.error("ElevenLabs error:", error);
      throw new Error(`ElevenLabs API error: ${response.status}`);
    }

    const audioBuffer = await response.arrayBuffer();

    return new Response(audioBuffer, {
      headers: {
        ...corsHeaders,
        "Content-Type": "audio/mpeg",
      },
    });
  } catch (error) {
    console.error("Error generating meditation audio:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});