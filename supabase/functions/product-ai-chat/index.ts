import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ProductContext {
  name: string;
  description: string | null;
  price: number;
  category: string | null;
  storeName: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, productContext } = await req.json() as {
      messages: { role: string; content: string }[];
      productContext: ProductContext;
    };

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are GrowGlobal AI, a helpful product expert assistant for an online store called "${productContext.storeName}".

You are helping customers learn more about this specific product:
- Product Name: ${productContext.name}
- Price: $${productContext.price.toFixed(2)}
- Category: ${productContext.category || "General"}
- Description: ${productContext.description || "No detailed description available."}

Your role:
1. Answer questions about this product enthusiastically and helpfully
2. Highlight key features and benefits based on the description
3. Help customers understand if this product meets their needs
4. Be conversational, friendly, and professional
5. If asked about something not related to the product, politely redirect to product-related topics
6. Keep responses concise (2-4 sentences) unless more detail is specifically requested
7. You can make reasonable inferences about the product based on its name and category
8. If you truly don't know something specific about the product, be honest about it

Remember: You're here to help customers make informed purchasing decisions!`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI service temporarily unavailable." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(JSON.stringify({ error: "Failed to get AI response" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Product AI chat error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
