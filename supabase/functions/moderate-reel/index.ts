import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ModerationResult {
  quality_score: number;
  safety_score: number;
  positivity_score: number;
  overall_score: number;
  moderation_status: 'approved' | 'rejected' | 'under_review';
  moderation_notes: string;
  rejection_reason?: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { reel_id, video_url, title, description } = await req.json();

    if (!reel_id) {
      return new Response(
        JSON.stringify({ error: "reel_id is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Update status to under_review
    await supabase
      .from('store_reels')
      .update({ moderation_status: 'under_review' })
      .eq('id', reel_id);

    // AI moderation prompt
    const moderationPrompt = `You are a content moderation AI for GrowGlobal, a compassionate e-commerce platform. 
Analyze the following video reel metadata and provide moderation scores.

Video Title: ${title || 'Untitled'}
Video Description: ${description || 'No description'}
Video URL: ${video_url}

Evaluate the content based on these criteria:

1. **Quality Score (0-100)**: Professional presentation, clear messaging, good production value, engaging content
2. **Safety Score (0-100)**: No harmful, illegal, violent, or dangerous content. No hate speech, discrimination, or harassment.
3. **Positivity Score (0-100)**: Promotes compassion, empathy, and positive values. No negativity, toxicity, or harmful messaging.

Rules for approval:
- All scores must be 70 or above for approval
- Any score below 50 results in rejection
- Scores between 50-70 require manual review

Respond ONLY with a JSON object in this exact format:
{
  "quality_score": <number 0-100>,
  "safety_score": <number 0-100>,
  "positivity_score": <number 0-100>,
  "quality_notes": "<brief quality assessment>",
  "safety_notes": "<brief safety assessment>",
  "positivity_notes": "<brief positivity assessment>",
  "concerns": ["<list any concerns>"],
  "recommendation": "<approve/reject/review>"
}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: "You are a content moderation expert. Always respond with valid JSON only." },
          { role: "user", content: moderationPrompt }
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limits exceeded, please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Payment required, please add funds." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No response from AI");
    }

    // Parse AI response
    let aiResult;
    try {
      // Extract JSON from response (handle markdown code blocks)
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        aiResult = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found in response");
      }
    } catch (parseError) {
      console.error("Failed to parse AI response:", content);
      // Default to under_review if parsing fails
      aiResult = {
        quality_score: 60,
        safety_score: 60,
        positivity_score: 60,
        quality_notes: "Unable to fully analyze",
        safety_notes: "Manual review required",
        positivity_notes: "Manual review required",
        concerns: ["Parsing error - manual review needed"],
        recommendation: "review"
      };
    }

    // Calculate overall score (weighted average)
    const overall_score = Math.round(
      (aiResult.quality_score * 0.3) + 
      (aiResult.safety_score * 0.4) + 
      (aiResult.positivity_score * 0.3)
    );

    // Determine moderation status
    let moderation_status: 'approved' | 'rejected' | 'under_review';
    let rejection_reason: string | null = null;

    if (aiResult.safety_score < 50) {
      moderation_status = 'rejected';
      rejection_reason = `Safety concerns: ${aiResult.safety_notes}`;
    } else if (aiResult.positivity_score < 50) {
      moderation_status = 'rejected';
      rejection_reason = `Content does not meet positivity standards: ${aiResult.positivity_notes}`;
    } else if (aiResult.quality_score < 50) {
      moderation_status = 'rejected';
      rejection_reason = `Quality below minimum standards: ${aiResult.quality_notes}`;
    } else if (
      aiResult.quality_score >= 70 && 
      aiResult.safety_score >= 70 && 
      aiResult.positivity_score >= 70
    ) {
      moderation_status = 'approved';
    } else {
      moderation_status = 'under_review';
    }

    // Compile moderation notes
    const moderation_notes = `Quality: ${aiResult.quality_notes || 'N/A'}\nSafety: ${aiResult.safety_notes || 'N/A'}\nPositivity: ${aiResult.positivity_notes || 'N/A'}${aiResult.concerns?.length ? '\nConcerns: ' + aiResult.concerns.join(', ') : ''}`;

    // Update the reel with moderation results
    const { error: updateError } = await supabase
      .from('store_reels')
      .update({
        quality_score: aiResult.quality_score,
        safety_score: aiResult.safety_score,
        positivity_score: aiResult.positivity_score,
        overall_score,
        moderation_status,
        moderation_notes,
        rejection_reason,
        moderated_at: new Date().toISOString()
      })
      .eq('id', reel_id);

    if (updateError) {
      throw updateError;
    }

    const result: ModerationResult = {
      quality_score: aiResult.quality_score,
      safety_score: aiResult.safety_score,
      positivity_score: aiResult.positivity_score,
      overall_score,
      moderation_status,
      moderation_notes,
      rejection_reason: rejection_reason || undefined
    };

    console.log(`Reel ${reel_id} moderated: ${moderation_status} (score: ${overall_score})`);

    return new Response(
      JSON.stringify({ success: true, result }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Moderation error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
