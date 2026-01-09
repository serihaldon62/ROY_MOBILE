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
    const { orderId, storeId, items, total, customerEmail, successUrl, cancelUrl } = await req.json();

    if (!orderId || !storeId || !items || !total) {
      return new Response(
        JSON.stringify({ error: "Missing required fields" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get store info including platform payment preference
    const { data: store, error: storeError } = await supabase
      .from("stores")
      .select("user_id, use_platform_payments, name")
      .eq("id", storeId)
      .single();

    if (storeError || !store) {
      throw new Error("Store not found");
    }

    let stripeSecretKey: string;

    // Check if using platform payments (GrowGlobal collects on behalf)
    if (store.use_platform_payments) {
      // Use GrowGlobal's platform Stripe key
      const platformStripeKey = Deno.env.get("STRIPE_SECRET_KEY");
      if (!platformStripeKey) {
        throw new Error("Platform payments not configured. Please contact support.");
      }
      stripeSecretKey = platformStripeKey;
      console.log(`Using platform Stripe for store: ${store.name}`);
    } else {
      // Use merchant's own Stripe key
      const { data: settings, error: settingsError } = await supabase
        .from("user_settings")
        .select("stripe_secret_key")
        .eq("user_id", store.user_id)
        .single();

      if (settingsError || !settings?.stripe_secret_key) {
        throw new Error("Stripe not configured. Please add your Stripe keys in Settings.");
      }
      stripeSecretKey = settings.stripe_secret_key;
      console.log(`Using merchant Stripe for store: ${store.name}`);
    }

    // Import Stripe dynamically
    const Stripe = (await import("https://esm.sh/stripe@14.21.0")).default;
    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: "2023-10-16",
    });

    // Create line items for Stripe
    const lineItems = items.map((item: any) => ({
      price_data: {
        currency: "usd",
        product_data: {
          name: item.name,
          images: item.image ? [item.image] : [],
        },
        unit_amount: Math.round(item.price * 100), // Stripe expects cents
      },
      quantity: item.quantity,
    }));

    // Create Stripe Checkout Session
    const sessionConfig: any = {
      payment_method_types: ["card"],
      line_items: lineItems,
      mode: "payment",
      success_url: successUrl,
      cancel_url: cancelUrl,
      customer_email: customerEmail,
      metadata: {
        orderId,
        storeId,
        usePlatformPayments: store.use_platform_payments ? "true" : "false",
      },
    };

    // Add application fee for platform payments (GrowGlobal takes a cut)
    // This would require Connect setup, but for now we just collect the full amount
    // and settle with merchants manually

    const session = await stripe.checkout.sessions.create(sessionConfig);

    // Update order with Stripe session ID
    await supabase
      .from("orders")
      .update({ stripe_payment_intent_id: session.id })
      .eq("id", orderId);

    return new Response(
      JSON.stringify({ url: session.url, sessionId: session.id }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Stripe checkout error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Failed to create checkout session" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
