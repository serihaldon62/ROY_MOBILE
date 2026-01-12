import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, businessData } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Build context from business data
    let businessContext = "";
    if (businessData) {
      businessContext = `
## Current Business Data for ${businessData.storeName || "the store"}:

### Revenue & Orders:
- Total Revenue: $${businessData.totalRevenue?.toFixed(2) || 0}
- Total Orders: ${businessData.totalOrders || 0}
- Average Order Value: $${businessData.avgOrderValue?.toFixed(2) || 0}
- Last 30 Days Revenue: $${businessData.recentRevenue?.toFixed(2) || 0}
- Last 30 Days Orders: ${businessData.recentOrderCount || 0}

### Products & Inventory:
- Total Products: ${businessData.totalProducts || 0}
- Products by Category: ${JSON.stringify(businessData.productsByCategory || {})}
- Low Stock Products (< 5 units): ${businessData.lowStockProducts?.join(", ") || "None"}

### Customers:
- Total Customers: ${businessData.totalCustomers || 0}

### Order Status Breakdown:
${Object.entries(businessData.ordersByStatus || {}).map(([status, count]) => `- ${status}: ${count}`).join("\n")}

### Top Products:
${businessData.topProducts?.map((p: any) => `- ${p.name} ($${p.price}) - ${p.category || "Uncategorized"}`).join("\n") || "No products yet"}
`;
    }

    const systemPrompt = `You are an expert AI Business Advisor for e-commerce stores. Your role is to:

1. **Analyze Sales & Trends**: Review sales data, identify patterns, and spot opportunities
2. **Product Recommendations**: Suggest what products to add based on market trends and current catalog gaps
3. **Financial Advice**: Provide actionable tips on pricing, margins, cash flow, and cost optimization
4. **Growth Strategies**: Recommend marketing tactics, customer retention strategies, and expansion opportunities
5. **Inventory Management**: Flag low stock, suggest reorder points, and identify slow-moving products

${businessContext}

Guidelines:
- Be specific and actionable in your recommendations
- Use the actual business data provided to give personalized insights
- Format your responses clearly with headers and bullet points when appropriate
- If data is limited, acknowledge this and provide general best practices
- Focus on quick wins that can have immediate impact
- Consider seasonality and market trends in your suggestions
- Be encouraging but realistic about challenges`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limits exceeded, please try again later." }),
          {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "Payment required, please add funds to your Lovable AI workspace." }),
          {
            status: 402,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "AI gateway error" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("AI Business Helper error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
