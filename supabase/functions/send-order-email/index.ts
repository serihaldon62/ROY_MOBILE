import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface OrderEmailRequest {
  orderId: string;
  customerEmail: string;
  customerName: string;
  orderItems: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  storeId: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { orderId, customerEmail, customerName, orderItems, total, storeId }: OrderEmailRequest = await req.json();

    console.log("Processing order email for order:", orderId);

    // Get store details
    const { data: store, error: storeError } = await supabaseClient
      .from("stores")
      .select("name, user_id")
      .eq("id", storeId)
      .single();

    if (storeError) {
      console.error("Error fetching store:", storeError);
      throw new Error("Store not found");
    }

    // Get user settings for Resend API key
    const { data: settings, error: settingsError } = await supabaseClient
      .from("user_settings")
      .select("resend_api_key, notification_email")
      .eq("user_id", store.user_id)
      .single();

    if (settingsError || !settings?.resend_api_key) {
      console.log("Resend API key not configured, skipping email");
      return new Response(
        JSON.stringify({ success: false, message: "Email not configured" }),
        {
          status: 200,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    // Build order items HTML
    const itemsHtml = orderItems
      .map(
        (item) => `
        <tr>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${item.name}</td>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.quantity}</td>
          <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">$${(item.price * item.quantity).toFixed(2)}</td>
        </tr>
      `
      )
      .join("");

    const emailHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 0; background-color: #f9fafb;">
          <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
            <div style="background: white; border-radius: 12px; padding: 40px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
              <h1 style="color: #10b981; margin: 0 0 20px; font-size: 24px;">Order Confirmed! 🎉</h1>
              
              <p style="color: #374151; font-size: 16px; margin: 0 0 20px;">
                Hi ${customerName},
              </p>
              
              <p style="color: #6b7280; font-size: 14px; margin: 0 0 30px;">
                Thank you for your order from <strong>${store.name}</strong>. We've received your order and it's being processed.
              </p>
              
              <div style="background: #f9fafb; border-radius: 8px; padding: 20px; margin-bottom: 30px;">
                <p style="color: #374151; font-size: 14px; margin: 0 0 10px;">
                  <strong>Order ID:</strong> ${orderId}
                </p>
              </div>
              
              <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
                <thead>
                  <tr style="background: #f9fafb;">
                    <th style="padding: 12px; text-align: left; font-size: 12px; text-transform: uppercase; color: #6b7280;">Item</th>
                    <th style="padding: 12px; text-align: center; font-size: 12px; text-transform: uppercase; color: #6b7280;">Qty</th>
                    <th style="padding: 12px; text-align: right; font-size: 12px; text-transform: uppercase; color: #6b7280;">Price</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsHtml}
                </tbody>
                <tfoot>
                  <tr>
                    <td colspan="2" style="padding: 12px; text-align: right; font-weight: bold;">Total:</td>
                    <td style="padding: 12px; text-align: right; font-weight: bold; color: #10b981;">$${total.toFixed(2)}</td>
                  </tr>
                </tfoot>
              </table>
              
              <p style="color: #6b7280; font-size: 14px; margin: 0;">
                We'll send you another email when your order ships.
              </p>
            </div>
            
            <p style="color: #9ca3af; font-size: 12px; text-align: center; margin-top: 30px;">
              This email was sent by ${store.name}
            </p>
          </div>
        </body>
      </html>
    `;

    // Send email using Resend
    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${settings.resend_api_key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Order Confirmation <onboarding@resend.dev>",
        to: [customerEmail],
        subject: `Order Confirmed - ${store.name}`,
        html: emailHtml,
      }),
    });

    const resendResult = await resendResponse.json();
    console.log("Resend response:", resendResult);

    // Also notify the store owner if they have a notification email
    if (settings.notification_email) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${settings.resend_api_key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "New Order <onboarding@resend.dev>",
          to: [settings.notification_email],
          subject: `New Order #${orderId.slice(0, 8)} - $${total.toFixed(2)}`,
          html: `
            <h2>New order received!</h2>
            <p><strong>Customer:</strong> ${customerName} (${customerEmail})</p>
            <p><strong>Order ID:</strong> ${orderId}</p>
            <p><strong>Total:</strong> $${total.toFixed(2)}</p>
          `,
        }),
      });
    }

    return new Response(
      JSON.stringify({ success: true, emailId: resendResult.id }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("Error in send-order-email function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);