import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  Store,
  ArrowLeft,
  Save,
  MessageCircle,
  CreditCard,
  Mail,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Copy,
  ExternalLink,
  HelpCircle,
  Cloud,
  RefreshCw,
  MapPin,
  TestTube,
  Globe,
  Coins,
  Video,
} from "lucide-react";
import { useLanguage, Currency } from "@/lib/i18n/LanguageContext";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface UserSettings {
  id?: string;
  whatsapp_api_key: string;
  whatsapp_phone_number: string;
  stripe_publishable_key: string;
  stripe_secret_key: string;
  razorpay_key_id: string;
  razorpay_key_secret: string;
  preferred_payment_gateway: string;
  resend_api_key: string;
  notification_email: string;
  salesforce_client_id: string;
  salesforce_client_secret: string;
  salesforce_connected: boolean;
  salesforce_instance_url: string;
  smtp_host: string;
  smtp_port: number;
  smtp_username: string;
  smtp_password: string;
  smtp_from_email: string;
  smtp_from_name: string;
  smtp_enabled: boolean;
  runway_api_key: string;
}

const currencies: { code: Currency; label: string; symbol: string }[] = [
  { code: 'EUR', label: 'Euro', symbol: '€' },
  { code: 'INR', label: 'Indian Rupee', symbol: '₹' },
];

import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { PullToRefreshIndicator } from "@/components/ui/pull-to-refresh";
import { StoreLocationSettings } from "@/components/settings/StoreLocationSettings";
import { GiveawayEntriesPanel } from "@/components/admin/GiveawayEntriesPanel";
import { useSubscription } from "@/hooks/useSubscription";

const Settings = () => {
  const { toast } = useToast();
  const { isSuperAdmin } = useSubscription();
  const { regionInfo, setCurrency } = useLanguage();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [testingSmtp, setTestingSmtp] = useState(false);
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});
  const [userId, setUserId] = useState<string | null>(null);
  const [settings, setSettings] = useState<UserSettings>({
    whatsapp_api_key: "",
    whatsapp_phone_number: "",
    stripe_publishable_key: "",
    stripe_secret_key: "",
    razorpay_key_id: "",
    razorpay_key_secret: "",
    preferred_payment_gateway: "stripe",
    resend_api_key: "",
    notification_email: "",
    salesforce_client_id: "",
    salesforce_client_secret: "",
    salesforce_connected: false,
    salesforce_instance_url: "",
    smtp_host: "",
    smtp_port: 587,
    smtp_username: "",
    smtp_password: "",
    smtp_from_email: "",
    smtp_from_name: "",
    smtp_enabled: false,
    runway_api_key: "",
  });

  const webhookUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/whatsapp-webhook`;
  const salesforceCallbackUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/salesforce-oauth-callback`;

  useEffect(() => {
    fetchSettings();
    
    // Check for Salesforce OAuth callback
    const salesforceStatus = searchParams.get('salesforce');
    if (salesforceStatus === 'connected') {
      toast({
        title: "Salesforce Connected!",
        description: "Your Salesforce account is now linked.",
      });
    } else if (salesforceStatus === 'error') {
      toast({
        variant: "destructive",
        title: "Salesforce Connection Failed",
        description: searchParams.get('message') || "Please try again.",
      });
    }
  }, [searchParams]);

  const fetchSettings = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      const { data, error } = await supabase
        .from("user_settings")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setSettings({
          id: data.id,
          whatsapp_api_key: data.whatsapp_api_key || "",
          whatsapp_phone_number: data.whatsapp_phone_number || "",
          stripe_publishable_key: data.stripe_publishable_key || "",
          stripe_secret_key: data.stripe_secret_key || "",
          razorpay_key_id: (data as any).razorpay_key_id || "",
          razorpay_key_secret: (data as any).razorpay_key_secret || "",
          preferred_payment_gateway: (data as any).preferred_payment_gateway || "stripe",
          resend_api_key: data.resend_api_key || "",
          notification_email: data.notification_email || "",
          salesforce_client_id: data.salesforce_client_id || "",
          salesforce_client_secret: data.salesforce_client_secret || "",
          salesforce_connected: data.salesforce_connected || false,
          salesforce_instance_url: data.salesforce_instance_url || "",
          smtp_host: (data as any).smtp_host || "",
          smtp_port: (data as any).smtp_port || 587,
          smtp_username: (data as any).smtp_username || "",
          smtp_password: (data as any).smtp_password || "",
          smtp_from_email: (data as any).smtp_from_email || "",
          smtp_from_name: (data as any).smtp_from_name || "",
          smtp_enabled: (data as any).smtp_enabled || false,
          runway_api_key: (data as any).runway_api_key || "",
        });
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const settingsData = {
        user_id: user.id,
        whatsapp_api_key: settings.whatsapp_api_key || null,
        whatsapp_phone_number: settings.whatsapp_phone_number || null,
        stripe_publishable_key: settings.stripe_publishable_key || null,
        stripe_secret_key: settings.stripe_secret_key || null,
        razorpay_key_id: settings.razorpay_key_id || null,
        razorpay_key_secret: settings.razorpay_key_secret || null,
        preferred_payment_gateway: settings.preferred_payment_gateway || "stripe",
        resend_api_key: settings.resend_api_key || null,
        notification_email: settings.notification_email || null,
        salesforce_client_id: settings.salesforce_client_id || null,
        salesforce_client_secret: settings.salesforce_client_secret || null,
        smtp_host: settings.smtp_host || null,
        smtp_port: settings.smtp_port || 587,
        smtp_username: settings.smtp_username || null,
        smtp_password: settings.smtp_password || null,
        smtp_from_email: settings.smtp_from_email || null,
        smtp_from_name: settings.smtp_from_name || null,
        smtp_enabled: settings.smtp_enabled || false,
        runway_api_key: settings.runway_api_key || null,
      };

      if (settings.id) {
        const { error } = await supabase
          .from("user_settings")
          .update(settingsData)
          .eq("id", settings.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("user_settings")
          .insert(settingsData);
        if (error) throw error;
      }

      toast({
        title: "Settings saved",
        description: "Your integration settings have been updated.",
      });
    } catch (error: unknown) {
      toast({
        variant: "destructive",
        title: "Error saving settings",
        description: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSalesforceConnect = () => {
    if (!settings.salesforce_client_id) {
      toast({
        variant: "destructive",
        title: "Missing Client ID",
        description: "Please save your Salesforce Client ID first.",
      });
      return;
    }

    const authUrl = new URL('https://login.salesforce.com/services/oauth2/authorize');
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('client_id', settings.salesforce_client_id);
    authUrl.searchParams.set('redirect_uri', salesforceCallbackUrl);
    authUrl.searchParams.set('state', userId || '');
    authUrl.searchParams.set('scope', 'api refresh_token');

    window.location.href = authUrl.toString();
  };

  const handleSyncAllCustomers = async () => {
    setSyncing(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      const response = await supabase.functions.invoke('salesforce-sync', {
        body: { action: 'sync_all_customers' },
      });

      if (response.error) throw response.error;

      toast({
        title: "Sync Complete",
        description: `Synced ${response.data.result?.synced || 0} customers to Salesforce.`,
      });
    } catch (error: unknown) {
      toast({
        variant: "destructive",
        title: "Sync Failed",
        description: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setSyncing(false);
    }
  };

  const testSmtpConnection = async () => {
    setTestingSmtp(true);
    try {
      const { error } = await supabase.functions.invoke("test-smtp", {
        body: {
          smtp_host: settings.smtp_host,
          smtp_port: settings.smtp_port,
          smtp_username: settings.smtp_username,
          smtp_password: settings.smtp_password,
          smtp_from_email: settings.smtp_from_email,
          smtp_from_name: settings.smtp_from_name,
          test_email: settings.notification_email || settings.smtp_from_email,
        },
      });

      if (error) throw error;
      toast({ title: "SMTP Test Successful", description: "Check your inbox for the test email" });
    } catch (error) {
      console.error("SMTP test failed:", error);
      toast({ variant: "destructive", title: "SMTP Test Failed", description: "Check your settings and try again" });
    } finally {
      setTestingSmtp(false);
    }
  };

  const toggleSecret = (key: string) => {
    setShowSecrets((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Webhook URL copied to clipboard",
    });
  };

  const getIntegrationStatus = (key: string) => {
    const value = settings[key as keyof UserSettings];
    return typeof value === 'string' && value.length > 0;
  };

  const { isRefreshing, pullProgress, containerRef, pullIndicatorStyle } = usePullToRefresh({
    onRefresh: fetchSettings,
    disabled: loading,
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted overflow-auto relative" ref={containerRef as React.RefObject<HTMLDivElement>}>
      <PullToRefreshIndicator 
        isRefreshing={isRefreshing} 
        pullProgress={pullProgress} 
        style={pullIndicatorStyle} 
      />
      
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border px-3 md:px-4 py-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 md:gap-4">
            <Button variant="ghost" size="sm" asChild className="shrink-0 min-h-[44px] md:min-h-0">
              <Link to="/dashboard">
                <ArrowLeft className="w-4 h-4 md:mr-2" />
                <span className="hidden md:inline">Back to Dashboard</span>
              </Link>
            </Button>
            <div className="h-6 w-px bg-border hidden md:block" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 gradient-primary rounded-lg flex items-center justify-center">
                <Store className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-display font-semibold text-foreground">Settings</span>
            </div>
          </div>
          <Button variant="hero" size="sm" onClick={handleSave} disabled={saving} className="min-h-[44px] md:min-h-0 w-full sm:w-auto">
            {saving ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            <span className="md:hidden">Save</span>
            <span className="hidden md:inline">Save Settings</span>
          </Button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-6 md:space-y-8">
        {/* Currency & Region Settings */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Globe className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="font-display font-semibold text-lg text-foreground">
                  Currency & Region
                </h2>
                <p className="text-sm text-muted-foreground">
                  Set your preferred currency for displaying prices
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <Coins className="w-4 h-4" />
              {currencies.find(c => c.code === regionInfo.currency)?.symbol} {regionInfo.currency}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <Label htmlFor="currency">Display Currency</Label>
              <Select
                value={regionInfo.currency}
                onValueChange={(value: Currency) => setCurrency(value)}
              >
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  {currencies.map((curr) => (
                    <SelectItem key={curr.code} value={curr.code}>
                      <span className="flex items-center gap-2">
                        <span className="font-medium">{curr.symbol}</span>
                        {curr.label} ({curr.code})
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                Currency is auto-detected based on your location (EUR for Europe, INR for India)
              </p>
            </div>
          </div>
        </div>

        {/* WhatsApp Integration */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <MessageCircle className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="font-display font-semibold text-lg text-foreground">
                  WhatsApp Bot Integration
                </h2>
                <p className="text-sm text-muted-foreground">
                  Manage your store via WhatsApp commands
                </p>
              </div>
            </div>
            {getIntegrationStatus("whatsapp_api_key") ? (
              <div className="flex items-center gap-1 text-primary text-sm">
                <CheckCircle2 className="w-4 h-4" />
                Connected
              </div>
            ) : (
              <div className="flex items-center gap-1 text-muted-foreground text-sm">
                <AlertCircle className="w-4 h-4" />
                Not configured
              </div>
            )}
          </div>

          {/* Setup Instructions */}
          <Accordion type="single" collapsible className="mb-6">
            <AccordionItem value="setup" className="border-border">
              <AccordionTrigger className="text-sm font-medium">
                <span className="flex items-center gap-2">
                  <HelpCircle className="w-4 h-4" />
                  How to set up WhatsApp Bot
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4 text-sm text-muted-foreground">
                  <div className="bg-secondary/50 rounded-lg p-4 space-y-3">
                    <p className="font-medium text-foreground">Step 1: Create Meta Business Account</p>
                    <ol className="list-decimal list-inside space-y-1 ml-2">
                      <li>Go to <a href="https://business.facebook.com" target="_blank" className="text-primary hover:underline">business.facebook.com</a></li>
                      <li>Create a Meta Business Account if you don't have one</li>
                      <li>Navigate to WhatsApp Manager</li>
                    </ol>
                  </div>
                  
                  <div className="bg-secondary/50 rounded-lg p-4 space-y-3">
                    <p className="font-medium text-foreground">Step 2: Create WhatsApp Business App</p>
                    <ol className="list-decimal list-inside space-y-1 ml-2">
                      <li>Go to <a href="https://developers.facebook.com/apps" target="_blank" className="text-primary hover:underline">developers.facebook.com/apps</a></li>
                      <li>Click "Create App" → Select "Business" type</li>
                      <li>Add WhatsApp product to your app</li>
                      <li>Get your Phone Number ID and Access Token</li>
                    </ol>
                  </div>

                  <div className="bg-secondary/50 rounded-lg p-4 space-y-3">
                    <p className="font-medium text-foreground">Step 3: Configure Webhook</p>
                    <ol className="list-decimal list-inside space-y-1 ml-2">
                      <li>In your app's WhatsApp settings, click "Configure Webhooks"</li>
                      <li>Enter the Webhook URL (shown below)</li>
                      <li>Enter verify token: <code className="bg-muted px-1 rounded">growglobal_verify_token</code></li>
                      <li>Subscribe to "messages" webhook field</li>
                    </ol>
                  </div>

                  <div className="bg-primary/10 rounded-lg p-4 space-y-2">
                    <p className="font-medium text-foreground">Your Webhook URL:</p>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 bg-background px-3 py-2 rounded text-xs break-all">
                        {webhookUrl}
                      </code>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(webhookUrl)}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="bg-accent/10 rounded-lg p-4 space-y-2">
                    <p className="font-medium text-foreground">Available Commands:</p>
                    <ul className="space-y-1">
                      <li><code className="text-primary">/orders</code> - View recent orders</li>
                      <li><code className="text-primary">/inventory</code> - Check inventory levels</li>
                      <li><code className="text-primary">/stats</code> - Get today's sales stats</li>
                      <li><code className="text-primary">/products</code> - List your products</li>
                      <li><code className="text-primary">/help</code> - Show all commands</li>
                    </ul>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <div className="space-y-4">
            <div>
              <Label htmlFor="whatsapp_phone">WhatsApp Business Phone Number ID</Label>
              <Input
                id="whatsapp_phone"
                placeholder="e.g., 1234567890123456"
                value={settings.whatsapp_phone_number}
                onChange={(e) =>
                  setSettings({ ...settings, whatsapp_phone_number: e.target.value })
                }
                className="mt-1.5"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Find this in your Meta Developer App → WhatsApp → API Setup
              </p>
            </div>
            <div>
              <Label htmlFor="whatsapp_api_key">WhatsApp Access Token</Label>
              <div className="relative mt-1.5">
                <Input
                  id="whatsapp_api_key"
                  type={showSecrets.whatsapp ? "text" : "password"}
                  placeholder="Enter your permanent access token"
                  value={settings.whatsapp_api_key}
                  onChange={(e) =>
                    setSettings({ ...settings, whatsapp_api_key: e.target.value })
                  }
                />
                <button
                  type="button"
                  onClick={() => toggleSecret("whatsapp")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showSecrets.whatsapp ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-1.5">
                Generate a permanent token in{" "}
                <a
                  href="https://developers.facebook.com/tools/accesstoken"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline inline-flex items-center gap-1"
                >
                  System Users settings
                  <ExternalLink className="w-3 h-3" />
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Payment Gateway Selection */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-accent" />
              </div>
              <div>
                <h2 className="font-display font-semibold text-lg text-foreground">
                  Payment Gateway
                </h2>
                <p className="text-sm text-muted-foreground">
                  Configure your payment processor
                </p>
              </div>
            </div>
            {(getIntegrationStatus("stripe_secret_key") || getIntegrationStatus("razorpay_key_secret")) ? (
              <div className="flex items-center gap-1 text-primary text-sm">
                <CheckCircle2 className="w-4 h-4" />
                {settings.preferred_payment_gateway === "razorpay" ? "Razorpay" : "Stripe"} Connected
              </div>
            ) : (
              <div className="flex items-center gap-1 text-muted-foreground text-sm">
                <AlertCircle className="w-4 h-4" />
                Not configured
              </div>
            )}
          </div>

          {/* Gateway Selector */}
          <div className="mb-6">
            <Label className="mb-3 block">Preferred Payment Gateway</Label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSettings({ ...settings, preferred_payment_gateway: "stripe" })}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  settings.preferred_payment_gateway === "stripe"
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-muted-foreground"
                }`}
              >
                <div className="font-semibold text-foreground mb-1">Stripe</div>
                <div className="text-xs text-muted-foreground">Global payments, cards & wallets</div>
              </button>
              <button
                type="button"
                onClick={() => setSettings({ ...settings, preferred_payment_gateway: "razorpay" })}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  settings.preferred_payment_gateway === "razorpay"
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-muted-foreground"
                }`}
              >
                <div className="font-semibold text-foreground mb-1">Razorpay</div>
                <div className="text-xs text-muted-foreground">India-focused, UPI & cards</div>
              </button>
            </div>
          </div>

          {/* Stripe Settings */}
          {settings.preferred_payment_gateway === "stripe" && (
            <div className="space-y-4 p-4 bg-secondary/30 rounded-lg">
              <h3 className="font-medium text-foreground flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                Stripe Configuration
              </h3>
              <div>
                <Label htmlFor="stripe_pk">Stripe Publishable Key</Label>
                <Input
                  id="stripe_pk"
                  placeholder="pk_live_..."
                  value={settings.stripe_publishable_key}
                  onChange={(e) =>
                    setSettings({ ...settings, stripe_publishable_key: e.target.value })
                  }
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="stripe_sk">Stripe Secret Key</Label>
                <div className="relative mt-1.5">
                  <Input
                    id="stripe_sk"
                    type={showSecrets.stripe ? "text" : "password"}
                    placeholder="sk_live_..."
                    value={settings.stripe_secret_key}
                    onChange={(e) =>
                      setSettings({ ...settings, stripe_secret_key: e.target.value })
                    }
                  />
                  <button
                    type="button"
                    onClick={() => toggleSecret("stripe")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showSecrets.stripe ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">
                  Get your API keys from{" "}
                  <a
                    href="https://dashboard.stripe.com/apikeys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline inline-flex items-center gap-1"
                  >
                    Stripe Dashboard
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </p>
              </div>
            </div>
          )}

          {/* Razorpay Settings */}
          {settings.preferred_payment_gateway === "razorpay" && (
            <div className="space-y-4 p-4 bg-secondary/30 rounded-lg">
              <h3 className="font-medium text-foreground flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                Razorpay Configuration
              </h3>
              <div>
                <Label htmlFor="razorpay_key_id">Razorpay Key ID</Label>
                <Input
                  id="razorpay_key_id"
                  placeholder="rzp_live_..."
                  value={settings.razorpay_key_id}
                  onChange={(e) =>
                    setSettings({ ...settings, razorpay_key_id: e.target.value })
                  }
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="razorpay_key_secret">Razorpay Key Secret</Label>
                <div className="relative mt-1.5">
                  <Input
                    id="razorpay_key_secret"
                    type={showSecrets.razorpay ? "text" : "password"}
                    placeholder="Enter your key secret"
                    value={settings.razorpay_key_secret}
                    onChange={(e) =>
                      setSettings({ ...settings, razorpay_key_secret: e.target.value })
                    }
                  />
                  <button
                    type="button"
                    onClick={() => toggleSecret("razorpay")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showSecrets.razorpay ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">
                  Get your API keys from{" "}
                  <a
                    href="https://dashboard.razorpay.com/app/keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline inline-flex items-center gap-1"
                  >
                    Razorpay Dashboard
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Email Integration */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Mail className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="font-display font-semibold text-lg text-foreground">
                  Email Notifications
                </h2>
                <p className="text-sm text-muted-foreground">
                  Send order confirmation and status update emails
                </p>
              </div>
            </div>
            {(settings.smtp_enabled || getIntegrationStatus("resend_api_key")) ? (
              <div className="flex items-center gap-1 text-primary text-sm">
                <CheckCircle2 className="w-4 h-4" />
                {settings.smtp_enabled ? "SMTP" : "Resend"} Connected
              </div>
            ) : (
              <div className="flex items-center gap-1 text-muted-foreground text-sm">
                <AlertCircle className="w-4 h-4" />
                Not configured
              </div>
            )}
          </div>

          {/* SMTP Configuration */}
          <div className="space-y-6">
            <div className="p-4 bg-secondary/30 rounded-lg space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-foreground">SMTP Configuration</h3>
                  <p className="text-sm text-muted-foreground">Use your own email server for notifications</p>
                </div>
                <div className="flex items-center gap-2">
                  <Label htmlFor="smtp_enabled" className="text-sm">Enable SMTP</Label>
                  <Switch
                    id="smtp_enabled"
                    checked={settings.smtp_enabled}
                    onCheckedChange={(checked) => setSettings({ ...settings, smtp_enabled: checked })}
                  />
                </div>
              </div>

              {settings.smtp_enabled && (
                <div className="space-y-4 pt-4 border-t border-border">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="smtp_host">SMTP Host</Label>
                      <Input
                        id="smtp_host"
                        placeholder="smtp.gmail.com"
                        value={settings.smtp_host}
                        onChange={(e) => setSettings({ ...settings, smtp_host: e.target.value })}
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label htmlFor="smtp_port">SMTP Port</Label>
                      <Input
                        id="smtp_port"
                        type="number"
                        placeholder="587"
                        value={settings.smtp_port}
                        onChange={(e) => setSettings({ ...settings, smtp_port: parseInt(e.target.value) || 587 })}
                        className="mt-1.5"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="smtp_username">Username</Label>
                      <Input
                        id="smtp_username"
                        placeholder="your@email.com"
                        value={settings.smtp_username}
                        onChange={(e) => setSettings({ ...settings, smtp_username: e.target.value })}
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label htmlFor="smtp_password">Password / App Password</Label>
                      <div className="relative mt-1.5">
                        <Input
                          id="smtp_password"
                          type={showSecrets.smtp ? "text" : "password"}
                          placeholder="Enter password"
                          value={settings.smtp_password}
                          onChange={(e) => setSettings({ ...settings, smtp_password: e.target.value })}
                        />
                        <button
                          type="button"
                          onClick={() => toggleSecret("smtp")}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                          {showSecrets.smtp ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="smtp_from_email">From Email</Label>
                      <Input
                        id="smtp_from_email"
                        placeholder="noreply@yourstore.com"
                        value={settings.smtp_from_email}
                        onChange={(e) => setSettings({ ...settings, smtp_from_email: e.target.value })}
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label htmlFor="smtp_from_name">From Name</Label>
                      <Input
                        id="smtp_from_name"
                        placeholder="Your Store Name"
                        value={settings.smtp_from_name}
                        onChange={(e) => setSettings({ ...settings, smtp_from_name: e.target.value })}
                        className="mt-1.5"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={testSmtpConnection}
                      disabled={testingSmtp || !settings.smtp_host}
                    >
                      {testingSmtp ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <TestTube className="w-4 h-4 mr-2" />
                      )}
                      Test SMTP Connection
                    </Button>
                    <p className="text-xs text-muted-foreground mt-1.5">
                      A test email will be sent to your notification email
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Fallback / Alternative: Resend */}
            <div className="p-4 bg-secondary/30 rounded-lg space-y-4">
              <h3 className="font-medium text-foreground">Resend (Alternative)</h3>
              <p className="text-sm text-muted-foreground">Use Resend API if SMTP is not configured</p>
              
              <div>
                <Label htmlFor="notification_email">Notification Email</Label>
                <Input
                  id="notification_email"
                  type="email"
                  placeholder="you@example.com"
                  value={settings.notification_email}
                  onChange={(e) => setSettings({ ...settings, notification_email: e.target.value })}
                  className="mt-1.5"
                />
                <p className="text-xs text-muted-foreground mt-1.5">
                  This email will receive order notifications
                </p>
              </div>
              <div>
                <Label htmlFor="resend_api_key">Resend API Key</Label>
                <div className="relative mt-1.5">
                  <Input
                    id="resend_api_key"
                    type={showSecrets.resend ? "text" : "password"}
                    placeholder="re_..."
                    value={settings.resend_api_key}
                    onChange={(e) => setSettings({ ...settings, resend_api_key: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => toggleSecret("resend")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showSecrets.resend ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">
                  Get your API key from{" "}
                  <a
                    href="https://resend.com/api-keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline inline-flex items-center gap-1"
                  >
                    Resend Dashboard
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* AI Video Generation (Runway ML) */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Video className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="font-display font-semibold text-lg text-foreground">
                  AI Video Generation
                </h2>
                <p className="text-sm text-muted-foreground">
                  Use Runway ML for AI-powered video generation
                </p>
              </div>
            </div>
            {getIntegrationStatus("runway_api_key") ? (
              <div className="flex items-center gap-1 text-primary text-sm">
                <CheckCircle2 className="w-4 h-4" />
                Connected
              </div>
            ) : (
              <div className="flex items-center gap-1 text-muted-foreground text-sm">
                <AlertCircle className="w-4 h-4" />
                Not configured
              </div>
            )}
          </div>

          {/* Setup Instructions */}
          <Accordion type="single" collapsible className="mb-6">
            <AccordionItem value="setup" className="border-border">
              <AccordionTrigger className="text-sm font-medium">
                <span className="flex items-center gap-2">
                  <HelpCircle className="w-4 h-4" />
                  How to set up Runway ML
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4 text-sm text-muted-foreground">
                  <div className="bg-secondary/50 rounded-lg p-4 space-y-3">
                    <p className="font-medium text-foreground">Step 1: Create Runway ML Account</p>
                    <ol className="list-decimal list-inside space-y-1 ml-2">
                      <li>Go to <a href="https://dev.runwayml.com" target="_blank" className="text-primary hover:underline">dev.runwayml.com</a></li>
                      <li>Sign up for a Developer account</li>
                      <li>Complete verification if required</li>
                    </ol>
                  </div>
                  
                  <div className="bg-secondary/50 rounded-lg p-4 space-y-3">
                    <p className="font-medium text-foreground">Step 2: Generate API Key</p>
                    <ol className="list-decimal list-inside space-y-1 ml-2">
                      <li>Go to Settings → API Keys</li>
                      <li>Click "Create API Key"</li>
                      <li>Copy the key and paste it below</li>
                    </ol>
                  </div>

                  <div className="bg-accent/10 rounded-lg p-4 space-y-2">
                    <p className="font-medium text-foreground">Pricing Note:</p>
                    <p>Runway ML charges approximately $0.05 per second of video generated. A 5-second video costs ~$0.25.</p>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <div className="space-y-4">
            <div>
              <Label htmlFor="runway_api_key">Runway ML API Key</Label>
              <div className="relative mt-1.5">
                <Input
                  id="runway_api_key"
                  type={showSecrets.runway ? "text" : "password"}
                  placeholder="rw_..."
                  value={settings.runway_api_key}
                  onChange={(e) =>
                    setSettings({ ...settings, runway_api_key: e.target.value })
                  }
                />
                <button
                  type="button"
                  onClick={() => toggleSecret("runway")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showSecrets.runway ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-1.5">
                Get your API key from{" "}
                <a
                  href="https://dev.runwayml.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline inline-flex items-center gap-1"
                >
                  Runway ML Dashboard
                  <ExternalLink className="w-3 h-3" />
                </a>
              </p>
            </div>
          </div>
        </div>


        {/* Salesforce Integration */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center">
                <Cloud className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <h2 className="font-display font-semibold text-lg text-foreground">
                  Salesforce CRM
                </h2>
                <p className="text-sm text-muted-foreground">
                  Sync customers and orders to Salesforce
                </p>
              </div>
            </div>
            {settings.salesforce_connected ? (
              <div className="flex items-center gap-1 text-primary text-sm">
                <CheckCircle2 className="w-4 h-4" />
                Connected
              </div>
            ) : (
              <div className="flex items-center gap-1 text-muted-foreground text-sm">
                <AlertCircle className="w-4 h-4" />
                Not configured
              </div>
            )}
          </div>

          {/* Setup Instructions */}
          <Accordion type="single" collapsible className="mb-6">
            <AccordionItem value="setup" className="border-border">
              <AccordionTrigger className="text-sm font-medium">
                <span className="flex items-center gap-2">
                  <HelpCircle className="w-4 h-4" />
                  How to set up Salesforce Integration
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4 text-sm text-muted-foreground">
                  <div className="bg-secondary/50 rounded-lg p-4 space-y-3">
                    <p className="font-medium text-foreground">Step 1: Create Connected App in Salesforce</p>
                    <ol className="list-decimal list-inside space-y-1 ml-2">
                      <li>Log in to Salesforce Setup</li>
                      <li>Search for "App Manager" in Quick Find</li>
                      <li>Click "New Connected App"</li>
                      <li>Fill in basic info (App Name, API Name, Contact Email)</li>
                    </ol>
                  </div>
                  
                  <div className="bg-secondary/50 rounded-lg p-4 space-y-3">
                    <p className="font-medium text-foreground">Step 2: Enable OAuth Settings</p>
                    <ol className="list-decimal list-inside space-y-1 ml-2">
                      <li>Check "Enable OAuth Settings"</li>
                      <li>Add the Callback URL (shown below)</li>
                      <li>Select scopes: "Access and manage your data (api)" and "Perform requests on your behalf at any time (refresh_token, offline_access)"</li>
                      <li>Save and wait 2-10 minutes for changes to propagate</li>
                    </ol>
                  </div>

                  <div className="bg-secondary/50 rounded-lg p-4 space-y-3">
                    <p className="font-medium text-foreground">Step 3: Get Consumer Key & Secret</p>
                    <ol className="list-decimal list-inside space-y-1 ml-2">
                      <li>Go back to your Connected App</li>
                      <li>Click "Manage Consumer Details"</li>
                      <li>Copy Consumer Key → paste as Client ID below</li>
                      <li>Copy Consumer Secret → paste as Client Secret below</li>
                    </ol>
                  </div>

                  <div className="bg-primary/10 rounded-lg p-4 space-y-2">
                    <p className="font-medium text-foreground">Your Callback URL (add this in Salesforce):</p>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 bg-background px-3 py-2 rounded text-xs break-all">
                        {salesforceCallbackUrl}
                      </code>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(salesforceCallbackUrl)}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="bg-accent/10 rounded-lg p-4 space-y-2">
                    <p className="font-medium text-foreground">What gets synced:</p>
                    <ul className="space-y-1">
                      <li>• <strong>Customers</strong> → Salesforce Contacts</li>
                      <li>• <strong>Orders</strong> → Salesforce Opportunities</li>
                      <li>• Automatic sync on new orders, or manual bulk sync</li>
                    </ul>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <div className="space-y-4">
            <div>
              <Label htmlFor="sf_client_id">Salesforce Client ID (Consumer Key)</Label>
              <Input
                id="sf_client_id"
                placeholder="3MVG9..."
                value={settings.salesforce_client_id}
                onChange={(e) =>
                  setSettings({ ...settings, salesforce_client_id: e.target.value })
                }
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="sf_client_secret">Salesforce Client Secret (Consumer Secret)</Label>
              <div className="relative mt-1.5">
                <Input
                  id="sf_client_secret"
                  type={showSecrets.salesforce ? "text" : "password"}
                  placeholder="Enter your consumer secret"
                  value={settings.salesforce_client_secret}
                  onChange={(e) =>
                    setSettings({ ...settings, salesforce_client_secret: e.target.value })
                  }
                />
                <button
                  type="button"
                  onClick={() => toggleSecret("salesforce")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showSecrets.salesforce ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {settings.salesforce_connected && settings.salesforce_instance_url && (
              <div className="bg-primary/5 rounded-lg p-3 text-sm">
                <span className="text-muted-foreground">Connected to: </span>
                <span className="font-medium text-foreground">{settings.salesforce_instance_url}</span>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              {!settings.salesforce_connected ? (
                <Button 
                  onClick={handleSalesforceConnect}
                  disabled={!settings.salesforce_client_id || !settings.salesforce_client_secret}
                  className="flex-1"
                >
                  <Cloud className="w-4 h-4 mr-2" />
                  Connect to Salesforce
                </Button>
              ) : (
                <>
                  <Button 
                    onClick={handleSalesforceConnect}
                    variant="outline"
                    className="flex-1"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Reconnect
                  </Button>
                  <Button 
                    onClick={handleSyncAllCustomers}
                    disabled={syncing}
                    className="flex-1"
                  >
                    {syncing ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <RefreshCw className="w-4 h-4 mr-2" />
                    )}
                    Sync All Customers
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Store Location for Marketplace */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <MapPin className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="font-display font-semibold text-lg text-foreground">
                Store Location
              </h2>
              <p className="text-sm text-muted-foreground">
                Set your location to appear in "Locate Locally" marketplace
              </p>
            </div>
          </div>
          
          <StoreLocationSettings />
        </div>

        {/* Superadmin: Giveaway Entries */}
        {isSuperAdmin && (
          <div className="space-y-2">
            <GiveawayEntriesPanel />
          </div>
        )}
      </div>
    </div>
  );
};

export default Settings;