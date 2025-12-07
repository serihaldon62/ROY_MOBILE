import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface WhatsAppMessage {
  from: string;
  text: { body: string };
  timestamp: string;
}

const supabase = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
);

// Send WhatsApp message via Meta API
async function sendWhatsAppMessage(to: string, message: string, accessToken: string, phoneNumberId: string) {
  const response = await fetch(
    `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: to,
        type: "text",
        text: { body: message },
      }),
    }
  );
  
  const result = await response.json();
  console.log("WhatsApp API response:", result);
  return result;
}

// Get user settings by phone number
async function getUserByPhone(phoneNumber: string) {
  const { data: settings, error } = await supabase
    .from("user_settings")
    .select("*, profiles!inner(user_id)")
    .eq("whatsapp_phone_number", phoneNumber)
    .single();
  
  if (error || !settings) {
    console.log("No user found for phone:", phoneNumber);
    return null;
  }
  
  return settings;
}

// Get store for user
async function getStore(userId: string) {
  const { data: store, error } = await supabase
    .from("stores")
    .select("*")
    .eq("user_id", userId)
    .single();
  
  return store;
}

// Handle /orders command
async function handleOrdersCommand(storeId: string) {
  const { data: orders, error } = await supabase
    .from("orders")
    .select("*")
    .eq("store_id", storeId)
    .order("created_at", { ascending: false })
    .limit(5);

  if (error || !orders || orders.length === 0) {
    return "📦 *No recent orders*\n\nYour store hasn't received any orders yet.";
  }

  let message = "📦 *Recent Orders*\n\n";
  orders.forEach((order, index) => {
    const statusEmoji = order.status === "shipped" ? "✅" : 
                        order.status === "processing" ? "⏳" : 
                        order.status === "packed" ? "📦" : "🆕";
    message += `${statusEmoji} #${order.id.slice(0, 8)} - $${order.total.toFixed(2)}\n`;
    message += `   Customer: ${order.customer_name}\n`;
    message += `   Status: ${order.status}\n\n`;
  });

  return message;
}

// Handle /inventory command
async function handleInventoryCommand(storeId: string) {
  const { data: products, error } = await supabase
    .from("products")
    .select("name, inventory_quantity, is_active")
    .eq("store_id", storeId)
    .order("inventory_quantity", { ascending: true })
    .limit(10);

  if (error || !products || products.length === 0) {
    return "📊 *No products found*\n\nAdd products to your store first.";
  }

  let message = "📊 *Inventory Status*\n\n";
  products.forEach((product) => {
    const stockEmoji = product.inventory_quantity <= 5 ? "🔴" : 
                       product.inventory_quantity <= 20 ? "🟡" : "🟢";
    const status = product.is_active ? "" : " (Inactive)";
    message += `${stockEmoji} ${product.name}${status}\n`;
    message += `   Stock: ${product.inventory_quantity} units\n\n`;
  });

  return message;
}

// Handle /stats command
async function handleStatsCommand(storeId: string) {
  // Get today's date range
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  // Get today's orders
  const { data: todayOrders } = await supabase
    .from("orders")
    .select("total")
    .eq("store_id", storeId)
    .gte("created_at", today.toISOString())
    .lt("created_at", tomorrow.toISOString());

  // Get total products
  const { count: productCount } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true })
    .eq("store_id", storeId);

  // Get low stock items
  const { count: lowStockCount } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true })
    .eq("store_id", storeId)
    .lte("inventory_quantity", 5);

  const todaySales = todayOrders?.reduce((sum, order) => sum + Number(order.total), 0) || 0;
  const orderCount = todayOrders?.length || 0;

  let message = "📊 *Today's Stats*\n\n";
  message += `💰 Sales: $${todaySales.toFixed(2)}\n`;
  message += `📦 Orders: ${orderCount}\n`;
  message += `🛍️ Total Products: ${productCount || 0}\n`;
  message += `⚠️ Low Stock Items: ${lowStockCount || 0}\n`;

  return message;
}

// Handle /products command
async function handleProductsCommand(storeId: string) {
  const { data: products, error } = await supabase
    .from("products")
    .select("name, price, inventory_quantity")
    .eq("store_id", storeId)
    .eq("is_active", true)
    .limit(10);

  if (error || !products || products.length === 0) {
    return "🛍️ *No active products*\n\nAdd products to your store first.";
  }

  let message = "🛍️ *Your Products*\n\n";
  products.forEach((product) => {
    message += `• ${product.name}\n`;
    message += `  💵 $${product.price.toFixed(2)} | Stock: ${product.inventory_quantity}\n\n`;
  });

  return message;
}

// Handle /help command
function handleHelpCommand() {
  return `🤖 *StoreCraft Bot Commands*

📦 */orders* - View recent orders
📊 */inventory* - Check inventory levels
📈 */stats* - Get today's sales stats
🛍️ */products* - List your products
❓ */help* - Show this help message

💡 *Tips:*
• Commands are case-insensitive
• Reply anytime to get updates
• You'll receive notifications for new orders`;
}

const handler = async (req: Request): Promise<Response> => {
  const url = new URL(req.url);
  
  // Handle webhook verification (GET request from Meta)
  if (req.method === "GET") {
    const mode = url.searchParams.get("hub.mode");
    const token = url.searchParams.get("hub.verify_token");
    const challenge = url.searchParams.get("hub.challenge");

    // Verify token should match what you set in Meta dashboard
    const verifyToken = Deno.env.get("WHATSAPP_VERIFY_TOKEN") || "storecraft_verify_token";
    
    if (mode === "subscribe" && token === verifyToken) {
      console.log("Webhook verified successfully");
      return new Response(challenge, { status: 200 });
    } else {
      console.log("Webhook verification failed");
      return new Response("Forbidden", { status: 403 });
    }
  }

  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    console.log("Received webhook:", JSON.stringify(body, null, 2));

    // Extract message from webhook payload
    const entry = body.entry?.[0];
    const changes = entry?.changes?.[0];
    const value = changes?.value;
    const messages = value?.messages;
    const contacts = value?.contacts;

    if (!messages || messages.length === 0) {
      console.log("No messages in webhook");
      return new Response(JSON.stringify({ status: "no_messages" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const message: WhatsAppMessage = messages[0];
    const contact = contacts?.[0];
    const fromNumber = message.from;
    const messageText = message.text?.body?.toLowerCase().trim() || "";
    const phoneNumberId = value?.metadata?.phone_number_id;

    console.log(`Message from ${fromNumber}: ${messageText}`);

    // Find user by registered phone number
    // For now, we'll look up by the business phone number in settings
    const { data: allSettings } = await supabase
      .from("user_settings")
      .select("*")
      .not("whatsapp_api_key", "is", null);

    if (!allSettings || allSettings.length === 0) {
      console.log("No configured WhatsApp users found");
      return new Response(JSON.stringify({ status: "no_configured_users" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Use the first configured user (in production, you'd match by phone number)
    const settings = allSettings[0];
    const accessToken = settings.whatsapp_api_key;

    // Get the user's store
    const store = await getStore(settings.user_id);
    if (!store) {
      await sendWhatsAppMessage(
        fromNumber,
        "❌ No store found. Please create a store first at StoreCraft.",
        accessToken,
        phoneNumberId
      );
      return new Response(JSON.stringify({ status: "no_store" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Process commands
    let response = "";
    
    if (messageText.startsWith("/orders")) {
      response = await handleOrdersCommand(store.id);
    } else if (messageText.startsWith("/inventory")) {
      response = await handleInventoryCommand(store.id);
    } else if (messageText.startsWith("/stats")) {
      response = await handleStatsCommand(store.id);
    } else if (messageText.startsWith("/products")) {
      response = await handleProductsCommand(store.id);
    } else if (messageText.startsWith("/help") || messageText === "hi" || messageText === "hello") {
      response = handleHelpCommand();
    } else {
      response = `👋 Hello! I'm your StoreCraft assistant.\n\nType */help* to see available commands.`;
    }

    // Send response
    await sendWhatsAppMessage(fromNumber, response, accessToken, phoneNumberId);

    return new Response(JSON.stringify({ status: "success" }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: any) {
    console.error("Error processing webhook:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
};

serve(handler);