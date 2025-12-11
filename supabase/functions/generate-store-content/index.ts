import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { businessType, businessName, niches, storeName, tagline } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const prompt = `You are a professional e-commerce copywriter. Generate content for an online store with these details:

Business Type: ${businessType}
Business/Store Name: ${storeName || businessName}
Niches: ${niches?.join(', ') || 'General'}
Tagline: ${tagline || 'Not provided'}

Generate the following in JSON format:
1. "description": A compelling store description (2-3 sentences, professional and engaging)
2. "sampleProducts": An array of 3 sample product suggestions with "name", "description", "suggestedPrice" (number) for this type of business
3. "seoTitle": An SEO-optimized page title (under 60 chars)
4. "seoDescription": An SEO meta description (under 160 chars)

Return ONLY valid JSON, no markdown or explanation.`;

    console.log("Generating store content for:", storeName || businessName);

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: "You are a professional e-commerce copywriter. Always respond with valid JSON only." },
          { role: "user", content: prompt }
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limits exceeded, please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    console.log("AI response received:", content?.substring(0, 200));

    // Parse JSON from response
    let parsedContent;
    try {
      // Clean up the response - remove markdown code blocks if present
      let cleanContent = content.trim();
      if (cleanContent.startsWith('```json')) {
        cleanContent = cleanContent.slice(7);
      } else if (cleanContent.startsWith('```')) {
        cleanContent = cleanContent.slice(3);
      }
      if (cleanContent.endsWith('```')) {
        cleanContent = cleanContent.slice(0, -3);
      }
      parsedContent = JSON.parse(cleanContent.trim());
    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError);
      // Return default content if parsing fails
      parsedContent = {
        description: `Welcome to ${storeName || businessName}! We offer quality ${niches?.[0] || 'products'} for our valued customers.`,
        sampleProducts: [
          { name: "Featured Product 1", description: "High-quality item for your needs", suggestedPrice: 99 },
          { name: "Featured Product 2", description: "Best-selling item in our collection", suggestedPrice: 149 },
          { name: "Featured Product 3", description: "Premium quality product", suggestedPrice: 199 },
        ],
        seoTitle: `${storeName || businessName} - Quality ${niches?.[0] || 'Products'} Online`,
        seoDescription: `Shop the best ${niches?.[0] || 'products'} at ${storeName || businessName}. Quality items, great prices, fast delivery.`,
      };
    }

    return new Response(JSON.stringify(parsedContent), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Error in generate-store-content:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to generate content";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
