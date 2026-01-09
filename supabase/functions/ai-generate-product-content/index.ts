import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ProductInput {
  name: string;
  price?: number;
  imageUrl?: string;
  description?: string;
}

interface StoreContext {
  storeName: string;
  tagline?: string;
  niche?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { products, storeContext }: { products: ProductInput[]; storeContext: StoreContext } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    if (!products || products.length === 0) {
      return new Response(JSON.stringify({ error: "No products provided" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`Generating content for ${products.length} products for store: ${storeContext.storeName}`);

    // Build the prompt for generating rich product descriptions
    const productList = products.map((p, i) => 
      `${i + 1}. Product Name: "${p.name}"${p.price ? `, Price: $${p.price}` : ''}${p.description ? `, Current Description: "${p.description}"` : ''}`
    ).join('\n');

    const prompt = `You are an expert e-commerce copywriter. Generate compelling, SEO-optimized product descriptions for an online store.

Store Details:
- Store Name: ${storeContext.storeName}
- Tagline: ${storeContext.tagline || 'Not provided'}
- Niche/Category: ${storeContext.niche || 'General retail'}

Products to describe:
${productList}

For EACH product, generate:
1. A rich, engaging description of at least 200 words that:
   - Highlights key features and benefits
   - Uses sensory language and emotional appeal
   - Includes potential use cases
   - Mentions quality and craftsmanship
   - Ends with a subtle call to action
2. A suggested category if not obvious
3. A short tagline (under 10 words)

Return a JSON object with this structure:
{
  "products": [
    {
      "name": "Original product name",
      "description": "The 200+ word rich description...",
      "tagline": "Short catchy tagline",
      "category": "Suggested category"
    }
  ]
}

Return ONLY valid JSON, no markdown or explanation.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { 
            role: "system", 
            content: "You are an expert e-commerce copywriter who creates compelling, detailed product descriptions. Always respond with valid JSON only." 
          },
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
    
    console.log("AI response received, length:", content?.length);

    // Parse JSON from response
    let parsedContent;
    try {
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
      // Return fallback content
      parsedContent = {
        products: products.map(p => ({
          name: p.name,
          description: `Discover the excellence of ${p.name} from ${storeContext.storeName}. This premium product has been carefully selected to meet your needs and exceed your expectations. Crafted with attention to detail, it represents the perfect blend of quality and value. Whether you're looking for reliability, style, or functionality, this item delivers on all fronts. Experience the difference that quality makes and add this exceptional product to your collection today.`,
          tagline: `Quality ${p.name} you'll love`,
          category: "General"
        }))
      };
    }

    return new Response(JSON.stringify(parsedContent), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Error in ai-generate-product-content:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to generate content";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
