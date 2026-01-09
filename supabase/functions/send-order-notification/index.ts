import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface OrderNotificationRequest {
  orderId: string;
  storeId: string;
  type: "status_update" | "shipped" | "delivered";
  customerEmail: string;
  customerName: string;
  orderStatus: string;
  trackingNumber?: string;
  deliveryPartner?: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const {
      orderId,
      storeId,
      type,
      customerEmail,
      customerName,
      orderStatus,
      trackingNumber,
      deliveryPartner,
    }: OrderNotificationRequest = await req.json();

    // Get store info
    const { data: store, error: storeError } = await supabase
      .from("stores")
      .select("name, user_id")
      .eq("id", storeId)
      .single();

    if (storeError || !store) {
      throw new Error("Store not found");
    }

    // Get user settings for SMTP config
    const { data: settings, error: settingsError } = await supabase
      .from("user_settings")
      .select("*")
      .eq("user_id", store.user_id)
      .single();

    if (settingsError || !settings) {
      throw new Error("User settings not found");
    }

    const smtpEnabled = (settings as Record<string, unknown>).smtp_enabled as boolean;
    const smtpHost = (settings as Record<string, unknown>).smtp_host as string;
    const smtpPort = (settings as Record<string, unknown>).smtp_port as number;
    const smtpUsername = (settings as Record<string, unknown>).smtp_username as string;
    const smtpPassword = (settings as Record<string, unknown>).smtp_password as string;
    const smtpFromEmail = (settings as Record<string, unknown>).smtp_from_email as string;
    const smtpFromName = (settings as Record<string, unknown>).smtp_from_name as string;

    // Try SMTP first, then fall back to Resend
    if (smtpEnabled && smtpHost && smtpUsername && smtpPassword) {
      const client = new SMTPClient({
        connection: {
          hostname: smtpHost,
          port: smtpPort || 587,
          tls: true,
          auth: {
            username: smtpUsername,
            password: smtpPassword,
          },
        },
      });

      const subject = getEmailSubject(type, orderStatus, store.name);
      const htmlContent = getEmailHtml(
        type,
        customerName,
        orderId,
        orderStatus,
        store.name,
        trackingNumber,
        deliveryPartner
      );

      await client.send({
        from: `${smtpFromName || store.name} <${smtpFromEmail || smtpUsername}>`,
        to: customerEmail,
        subject,
        content: "Please view this email in HTML format.",
        html: htmlContent,
      });

      await client.close();

      console.log("Email sent via SMTP");
    } else if (settings.resend_api_key) {
      // Fallback to Resend
      const resendResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${settings.resend_api_key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: `${store.name} <onboarding@resend.dev>`,
          to: [customerEmail],
          subject: getEmailSubject(type, orderStatus, store.name),
          html: getEmailHtml(type, customerName, orderId, orderStatus, store.name, trackingNumber, deliveryPartner),
        }),
      });

      if (!resendResponse.ok) {
        throw new Error("Failed to send email via Resend");
      }

      const subject = getEmailSubject(type, orderStatus, store.name);
      const htmlContent = getEmailHtml(
        type,
        customerName,
        orderId,
        orderStatus,
        store.name,
        trackingNumber,
        deliveryPartner
      );

      await resend.emails.send({
        from: `${store.name} <onboarding@resend.dev>`,
        to: [customerEmail],
        subject,
        html: htmlContent,
      });

      console.log("Email sent via Resend");
    } else {
      throw new Error("No email configuration found. Please set up SMTP or Resend.");
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: unknown) {
    console.error("Error sending notification:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

function getEmailSubject(type: string, status: string, storeName: string): string {
  switch (type) {
    case "shipped":
      return `🚚 Your order has been shipped - ${storeName}`;
    case "delivered":
      return `✅ Your order has been delivered - ${storeName}`;
    default:
      return `📦 Order Update: ${status.toUpperCase()} - ${storeName}`;
  }
}

function getEmailHtml(
  type: string,
  customerName: string,
  orderId: string,
  status: string,
  storeName: string,
  trackingNumber?: string,
  deliveryPartner?: string
): string {
  const trackingSection =
    trackingNumber && deliveryPartner
      ? `
    <div style="background-color: #f0f9ff; padding: 16px; border-radius: 8px; margin: 16px 0;">
      <h3 style="margin: 0 0 8px 0; color: #0369a1;">Tracking Information</h3>
      <p style="margin: 4px 0;"><strong>Carrier:</strong> ${deliveryPartner}</p>
      <p style="margin: 4px 0;"><strong>Tracking Number:</strong> ${trackingNumber}</p>
    </div>
  `
      : "";

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f5f5f5; margin: 0; padding: 20px;">
      <div style="max-width: 600px; margin: 0 auto; background-color: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
        <div style="background: linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%); color: white; padding: 32px; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">${storeName}</h1>
        </div>
        
        <div style="padding: 32px;">
          <h2 style="color: #1f2937; margin-top: 0;">Hi ${customerName}! 👋</h2>
          
          <p style="color: #4b5563; line-height: 1.6;">
            ${getStatusMessage(type, status)}
          </p>

          <div style="background-color: #f9fafb; padding: 16px; border-radius: 8px; margin: 16px 0;">
            <p style="margin: 0; color: #6b7280;">Order ID</p>
            <p style="margin: 4px 0 0 0; font-family: monospace; font-size: 16px; color: #1f2937;">#${orderId.slice(0, 8)}</p>
          </div>

          <div style="background-color: #f0fdf4; padding: 16px; border-radius: 8px; margin: 16px 0;">
            <p style="margin: 0; color: #166534;">Current Status</p>
            <p style="margin: 4px 0 0 0; font-size: 18px; font-weight: bold; color: #15803d; text-transform: uppercase;">${status}</p>
          </div>

          ${trackingSection}

          <p style="color: #4b5563; line-height: 1.6;">
            If you have any questions about your order, feel free to reply to this email.
          </p>

          <p style="color: #4b5563; margin-top: 24px;">
            Thank you for shopping with us! 🙏
          </p>
        </div>

        <div style="background-color: #f9fafb; padding: 24px; text-align: center; border-top: 1px solid #e5e7eb;">
          <p style="margin: 0; color: #9ca3af; font-size: 14px;">
            ${storeName} • Powered by GrowGlobal
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
}

function getStatusMessage(type: string, status: string): string {
  switch (type) {
    case "shipped":
      return "Great news! Your order has been shipped and is on its way to you. You can track your package using the tracking information below.";
    case "delivered":
      return "Your order has been delivered! We hope you love your purchase. If you have any questions or concerns, please don't hesitate to reach out.";
    default:
      return `Your order status has been updated to <strong>${status.toUpperCase()}</strong>. We'll keep you posted on any further updates.`;
  }
}

serve(handler);
