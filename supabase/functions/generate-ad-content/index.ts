import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AdContentRequest {
  productName: string;
  productDescription?: string;
  productPrice?: number;
  productImage?: string;
  storeName: string;
  objective: 'awareness' | 'traffic' | 'engagement' | 'leads' | 'sales';
  targetAudience?: string;
  tone?: 'professional' | 'casual' | 'urgent' | 'friendly';
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const requestBody: AdContentRequest = await req.json();
    const { productName, productDescription, productPrice, storeName, objective, targetAudience, tone = 'professional' } = requestBody;

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const systemPrompt = `You are an expert social media ad copywriter specializing in Meta (Facebook/Instagram) advertising. 
You create compelling, high-converting ad copy that follows Meta's advertising policies and best practices.
Your copy should be:
- Attention-grabbing with strong hooks
- Benefit-focused rather than feature-focused
- Include clear calls-to-action
- Optimized for the chosen objective
- Within character limits (Primary text: 125 chars visible, Headline: 40 chars, Description: 25 chars)`;

    const userPrompt = `Create ad copy for the following:

Product: ${productName}
Description: ${productDescription || 'N/A'}
Price: ${productPrice ? `$${productPrice}` : 'N/A'}
Store: ${storeName}
Campaign Objective: ${objective}
Target Audience: ${targetAudience || 'General audience'}
Tone: ${tone}

Generate 3 ad variations, each with:
1. Primary Text (main ad copy, engaging and benefit-focused)
2. Headline (short, punchy, attention-grabbing)
3. Description (brief supporting text)
4. Call-to-Action suggestion

Also provide:
- Target audience suggestions (age, interests, behaviors)
- Recommended ad placements
- Budget recommendation (daily)
- Estimated reach based on typical Meta benchmarks

Return as JSON with this structure:
{
  "variations": [
    {
      "primaryText": "...",
      "headline": "...",
      "description": "...",
      "callToAction": "SHOP_NOW | LEARN_MORE | SIGN_UP | etc"
    }
  ],
  "targeting": {
    "ageRange": { "min": 18, "max": 65 },
    "interests": ["interest1", "interest2"],
    "behaviors": ["behavior1"],
    "demographics": ["demographic1"]
  },
  "placements": ["feed", "stories", "reels"],
  "budgetRecommendation": {
    "daily": 20,
    "currency": "USD",
    "rationale": "..."
  },
  "estimatedReach": {
    "daily": "10,000 - 50,000",
    "impressions": "15,000 - 75,000"
  }
}`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-3-flash-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7,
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
    const content = aiResponse.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error('No content generated');
    }

    // Parse JSON from response
    let parsedContent;
    try {
      const jsonMatch = content.match(/```json\n?([\s\S]*?)\n?```/) || content.match(/\{[\s\S]*\}/);
      const jsonStr = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : content;
      parsedContent = JSON.parse(jsonStr);
    } catch {
      parsedContent = { rawContent: content };
    }

    return new Response(JSON.stringify(parsedContent), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error generating ad content:', error);
    return new Response(JSON.stringify({ 
      error: error instanceof Error ? error.message : 'Failed to generate ad content' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
