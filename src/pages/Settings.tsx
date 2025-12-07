import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
} from "lucide-react";

interface UserSettings {
  id?: string;
  whatsapp_api_key: string;
  whatsapp_phone_number: string;
  stripe_publishable_key: string;
  stripe_secret_key: string;
  resend_api_key: string;
  notification_email: string;
}

const Settings = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});
  const [settings, setSettings] = useState<UserSettings>({
    whatsapp_api_key: "",
    whatsapp_phone_number: "",
    stripe_publishable_key: "",
    stripe_secret_key: "",
    resend_api_key: "",
    notification_email: "",
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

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
          resend_api_key: data.resend_api_key || "",
          notification_email: data.notification_email || "",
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
        resend_api_key: settings.resend_api_key || null,
        notification_email: settings.notification_email || null,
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
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error saving settings",
        description: error.message,
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleSecret = (key: string) => {
    setShowSecrets((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const getIntegrationStatus = (key: string) => {
    const value = settings[key as keyof UserSettings];
    return value && value.length > 0;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link to="/dashboard">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Link>
          </Button>
          <div className="h-6 w-px bg-border" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 gradient-primary rounded-lg flex items-center justify-center">
              <Store className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-display font-semibold text-foreground">Settings</span>
          </div>
        </div>
        <Button variant="hero" size="sm" onClick={handleSave} disabled={saving}>
          {saving ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          Save Settings
        </Button>
      </header>

      <div className="max-w-4xl mx-auto p-8 space-y-8">
        {/* WhatsApp Integration */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <MessageCircle className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h2 className="font-display font-semibold text-lg text-foreground">
                  WhatsApp Integration
                </h2>
                <p className="text-sm text-muted-foreground">
                  Connect your WhatsApp Business API to manage orders via chat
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

          <div className="space-y-4">
            <div>
              <Label htmlFor="whatsapp_phone">WhatsApp Phone Number</Label>
              <Input
                id="whatsapp_phone"
                placeholder="+1234567890"
                value={settings.whatsapp_phone_number}
                onChange={(e) =>
                  setSettings({ ...settings, whatsapp_phone_number: e.target.value })
                }
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="whatsapp_api_key">WhatsApp API Key</Label>
              <div className="relative mt-1.5">
                <Input
                  id="whatsapp_api_key"
                  type={showSecrets.whatsapp ? "text" : "password"}
                  placeholder="Enter your WhatsApp Business API key"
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
                Get your API key from{" "}
                <a
                  href="https://business.whatsapp.com/products/business-platform"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  WhatsApp Business Platform
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Stripe Integration */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-accent" />
              </div>
              <div>
                <h2 className="font-display font-semibold text-lg text-foreground">
                  Stripe Payments
                </h2>
                <p className="text-sm text-muted-foreground">
                  Accept payments securely with Stripe
                </p>
              </div>
            </div>
            {getIntegrationStatus("stripe_secret_key") ? (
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

          <div className="space-y-4">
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
                  className="text-primary hover:underline"
                >
                  Stripe Dashboard
                </a>
              </p>
            </div>
          </div>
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
                  Send order confirmation emails to customers
                </p>
              </div>
            </div>
            {getIntegrationStatus("resend_api_key") ? (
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

          <div className="space-y-4">
            <div>
              <Label htmlFor="notification_email">Notification Email</Label>
              <Input
                id="notification_email"
                type="email"
                placeholder="you@example.com"
                value={settings.notification_email}
                onChange={(e) =>
                  setSettings({ ...settings, notification_email: e.target.value })
                }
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
                  onChange={(e) =>
                    setSettings({ ...settings, resend_api_key: e.target.value })
                  }
                />
                <button
                  type="button"
                  onClick={() => toggleSecret("resend")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showSecrets.resend ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-1.5">
                Get your API key from{" "}
                <a
                  href="https://resend.com/api-keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  Resend Dashboard
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;