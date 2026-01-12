import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { url, source_type, store_id, preview_only } = await req.json();

    if (!url) {
      throw new Error("URL is required");
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get the user from the request
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("Authorization header required");
    }

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      throw new Error("Invalid authentication");
    }

    // Fetch the webpage
    console.log(`Fetching products from: ${url}`);
    
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch URL: ${response.status}`);
    }

    const html = await response.text();

    // Use AI to extract product data from the HTML
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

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
            content: `You are a product data extraction expert. Extract product information from HTML and return it as a structured JSON array.

For each product, extract:
- name: The product title/name
- description: Product description (can be empty if not found)
- price: The price as a number (remove currency symbols)
- image_url: The main product image URL (make it absolute if relative)

Return ONLY a valid JSON array with no explanation. Example:
[{"name": "Product Name", "description": "Description here", "price": 29.99, "image_url": "https://..."}]

If no products are found, return an empty array: []`
          },
          {
            role: "user",
            content: `Extract all products from this ${source_type === 'holvi' ? 'Holvi store' : 'e-commerce'} page HTML. The base URL is ${url}. Here's the HTML:\n\n${html.substring(0, 50000)}`
          }
        ],
        temperature: 0.1,
      }),
    });

    if (!aiResponse.ok) {
      const errText = await aiResponse.text();
      console.error("AI API error:", errText);
      throw new Error("Failed to extract products with AI");
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content || "[]";

    // Parse the JSON response
    let products = [];
    try {
      // Clean the response - remove markdown code blocks if present
      let cleanContent = content.trim();
      if (cleanContent.startsWith("```json")) {
        cleanContent = cleanContent.replace(/^```json\n?/, "").replace(/\n?```$/, "");
      } else if (cleanContent.startsWith("```")) {
        cleanContent = cleanContent.replace(/^```\n?/, "").replace(/\n?```$/, "");
      }
      products = JSON.parse(cleanContent);
    } catch (parseError) {
      console.error("Failed to parse AI response:", content);
      throw new Error("Failed to parse product data");
    }

    if (!Array.isArray(products)) {
      products = [];
    }

    console.log(`Extracted ${products.length} products`);

    // If preview_only mode, return products without inserting
    if (preview_only) {
      return new Response(
        JSON.stringify({
          success: true,
          preview: true,
          products: products,
          total_count: products.length,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Determine which store to add products to
    let targetStoreId = store_id;
    
    if (!targetStoreId) {
      // Get or create a store for the user
      const { data: existingStore } = await supabase
        .from("stores")
        .select("id")
        .eq("user_id", user.id)
        .single();

      if (existingStore) {
        targetStoreId = existingStore.id;
      } else {
        // Create a new store
        const { data: newStore, error: storeError } = await supabase
          .from("stores")
          .insert({
            user_id: user.id,
            name: "My Imported Store",
            slug: `store-${Date.now()}`,
            is_published: false,
          })
          .select()
          .single();

        if (storeError) throw storeError;
        targetStoreId = newStore.id;
      }
    }

    // Insert products into the database
    const productsToInsert = products.map((p: any) => ({
      store_id: targetStoreId,
      name: p.name || "Unnamed Product",
      description: p.description || null,
      price: parseFloat(p.price) || 0,
      images: p.image_url ? [p.image_url] : null,
      inventory_quantity: 10, // Default quantity
      is_active: true,
    }));

    if (productsToInsert.length > 0) {
      const { error: insertError } = await supabase
        .from("products")
        .insert(productsToInsert);

      if (insertError) {
        console.error("Insert error:", insertError);
        throw new Error("Failed to save products");
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        products_imported: productsToInsert.length,
        store_id: targetStoreId,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
