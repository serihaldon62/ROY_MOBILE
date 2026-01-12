import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, stripe-signature",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!stripeSecretKey) {
      throw new Error("Stripe is not configured");
    }

    const Stripe = (await import("https://esm.sh/stripe@14.21.0")).default;
    const stripe = new Stripe(stripeSecretKey, { apiVersion: "2023-10-16" });

    const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
    const supabase = createClient(supabaseUrl!, supabaseServiceKey!);

    const body = await req.text();
    const sig = req.headers.get("stripe-signature");

    // For now, we'll process without signature verification
    // In production, you should verify the webhook signature
    const event = JSON.parse(body);

    console.log("Received webhook event:", event.type);

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      
      if (session.mode === "subscription" && session.metadata?.user_id) {
        const userId = session.metadata.user_id;
        const plan = session.metadata.plan || "growth";
        const productLimit = parseInt(session.metadata.product_limit || "999999");

        // Update subscription in database
        const { error } = await supabase
          .from("subscriptions")
          .upsert({
            user_id: userId,
            plan: plan,
            product_limit: productLimit,
            status: "active",
            stripe_subscription_id: session.subscription,
            stripe_customer_id: session.customer,
            current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          }, {
            onConflict: "user_id",
          });

        if (error) {
          console.error("Error updating subscription:", error);
          throw error;
        }

        console.log(`Subscription updated for user ${userId} to ${plan}`);
      }
    }

    if (event.type === "customer.subscription.deleted") {
      const subscription = event.data.object;
      
      // Find user by stripe customer ID and downgrade
      const { data: subData } = await supabase
        .from("subscriptions")
        .select("user_id")
        .eq("stripe_subscription_id", subscription.id)
        .single();

      if (subData) {
        await supabase
          .from("subscriptions")
          .update({
            plan: "free",
            product_limit: 2,
            status: "canceled",
            stripe_subscription_id: null,
          })
          .eq("user_id", subData.user_id);

        console.log(`Subscription canceled for user ${subData.user_id}`);
      }
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("Webhook error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
