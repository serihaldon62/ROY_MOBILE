import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface TestSmtpRequest {
  smtp_host: string;
  smtp_port: number;
  smtp_username: string;
  smtp_password: string;
  smtp_from_email: string;
  smtp_from_name: string;
  test_email: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const {
      smtp_host,
      smtp_port,
      smtp_username,
      smtp_password,
      smtp_from_email,
      smtp_from_name,
      test_email,
    }: TestSmtpRequest = await req.json();

    if (!smtp_host || !smtp_username || !smtp_password || !test_email) {
      throw new Error("Missing required SMTP configuration");
    }

    const client = new SMTPClient({
      connection: {
        hostname: smtp_host,
        port: smtp_port || 587,
        tls: true,
        auth: {
          username: smtp_username,
          password: smtp_password,
        },
      },
    });

    await client.send({
      from: `${smtp_from_name || "GrowGlobal"} <${smtp_from_email || smtp_username}>`,
      to: test_email,
      subject: "✅ SMTP Test Successful - GrowGlobal",
      content: "Your SMTP configuration is working correctly!",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 20px;">
          <div style="max-width: 500px; margin: 0 auto; text-align: center;">
            <div style="font-size: 48px; margin-bottom: 16px;">✅</div>
            <h1 style="color: #10b981; margin-bottom: 8px;">SMTP Test Successful!</h1>
            <p style="color: #6b7280;">
              Your email configuration is working correctly. Order notifications will be sent using these settings.
            </p>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;">
            <p style="color: #9ca3af; font-size: 14px;">
              Sent from GrowGlobal • ${new Date().toLocaleString()}
            </p>
          </div>
        </body>
        </html>
      `,
    });

    await client.close();

    console.log("SMTP test email sent successfully");

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: unknown) {
    console.error("SMTP test failed:", error);
    const message = error instanceof Error ? error.message : "SMTP connection failed";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);
