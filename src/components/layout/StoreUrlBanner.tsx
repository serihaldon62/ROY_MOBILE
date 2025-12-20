import { useState } from "react";
import { Globe, Copy, Check, ExternalLink, Link2, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

interface StoreUrlBannerProps {
  storeSlug: string;
  storeId: string;
  customDomain?: string | null;
  domainVerified?: boolean;
  isPublished?: boolean;
  onSlugUpdate?: () => void;
}

export function StoreUrlBanner({ 
  storeSlug, 
  storeId,
  customDomain, 
  domainVerified,
  isPublished,
  onSlugUpdate
}: StoreUrlBannerProps) {
  const [copied, setCopied] = useState(false);
  const [showDomainDialog, setShowDomainDialog] = useState(false);
  const [newSlug, setNewSlug] = useState(storeSlug);
  const [checkingSlug, setCheckingSlug] = useState(false);
  const [slugAvailable, setSlugAvailable] = useState<boolean | null>(null);
  const [savingSlug, setSavingSlug] = useState(false);
  const [savingDomain, setSavingDomain] = useState(false);
  const [newCustomDomain, setNewCustomDomain] = useState(customDomain || "");
  
  // Base domain for store URLs
  const BASE_DOMAIN = "growglobal.cloud";
  
  // Generate the store URLs - clean format without /store/ prefix
  const getStoreUrl = () => {
    if (domainVerified && customDomain) {
      return `https://${customDomain}`;
    }
    // Clean URL format: growglobal.cloud/{slug}
    return `https://${BASE_DOMAIN}/${storeSlug}`;
  };

  const getPreviewUrl = () => {
    // For preview in Lovable, use current origin with clean format
    return `${window.location.origin}/${storeSlug}`;
  };

  const getDisplayUrl = () => {
    if (domainVerified && customDomain) {
      return customDomain;
    }
    return `${BASE_DOMAIN}/${storeSlug}`;
  };

  const storeUrl = getStoreUrl();
  const previewUrl = getPreviewUrl();
  const displayUrl = getDisplayUrl();
  
  const copyUrl = () => {
    navigator.clipboard.writeText(storeUrl);
    setCopied(true);
    toast.success("Store URL copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const formatSlug = (input: string) => {
    return input
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  };

  const handleSlugChange = (value: string) => {
    const formatted = formatSlug(value);
    setNewSlug(formatted);
    setSlugAvailable(null);
  };

  const checkSlugAvailability = async () => {
    if (!newSlug || newSlug === storeSlug) {
      setSlugAvailable(null);
      return;
    }

    setCheckingSlug(true);
    try {
      const { data, error } = await supabase
        .from("stores")
        .select("id")
        .eq("slug", newSlug)
        .maybeSingle();

      if (error) throw error;
      setSlugAvailable(!data);
    } catch (error) {
      console.error("Error checking slug:", error);
      toast.error("Failed to check availability");
    } finally {
      setCheckingSlug(false);
    }
  };

  const saveNewSlug = async () => {
    if (!newSlug || newSlug === storeSlug || !slugAvailable) return;

    setSavingSlug(true);
    try {
      const { error } = await supabase
        .from("stores")
        .update({ slug: newSlug })
        .eq("id", storeId);

      if (error) throw error;

      toast.success("Store URL updated successfully!");
      setShowDomainDialog(false);
      onSlugUpdate?.();
    } catch (error: any) {
      console.error("Error updating slug:", error);
      if (error.code === "23505") {
        toast.error("This URL is already taken");
        setSlugAvailable(false);
      } else {
        toast.error("Failed to update store URL");
      }
    } finally {
      setSavingSlug(false);
    }
  };

  const saveCustomDomain = async () => {
    setSavingDomain(true);
    try {
      const { error } = await supabase
        .from("stores")
        .update({ 
          custom_domain: newCustomDomain || null,
          domain_verified: false 
        })
        .eq("id", storeId);

      if (error) throw error;

      toast.success("Custom domain saved! Please configure your DNS records.");
      onSlugUpdate?.();
    } catch (error) {
      console.error("Error saving custom domain:", error);
      toast.error("Failed to save custom domain");
    } finally {
      setSavingDomain(false);
    }
  };

  return (
    <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-accent/10 border-b border-border px-4 py-3">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <Globe className="w-4 h-4 text-primary" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-muted-foreground">Your Store URL</span>
            <a 
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-foreground hover:text-primary transition-colors flex items-center gap-1"
            >
              {displayUrl}
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={copyUrl}
            className="gap-2"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-primary" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy
              </>
            )}
          </Button>
          
          <Dialog open={showDomainDialog} onOpenChange={setShowDomainDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Link2 className="w-4 h-4" />
                {customDomain ? "Manage Domain" : "Edit Store URL"}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Store URL Settings</DialogTitle>
                <DialogDescription>
                  Customize your store URL or connect a custom domain
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-6 py-4">
                {/* Free Store URL Section */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Free Store URL</Label>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 flex items-center border border-input rounded-md overflow-hidden">
                      <span className="px-3 py-2 bg-muted text-sm text-muted-foreground border-r border-input">
                        /store/
                      </span>
                      <Input 
                        value={newSlug}
                        onChange={(e) => handleSlugChange(e.target.value)}
                        onBlur={checkSlugAvailability}
                        placeholder="my-store"
                        className="border-0 focus-visible:ring-0"
                      />
                    </div>
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={checkSlugAvailability}
                      disabled={checkingSlug || !newSlug || newSlug === storeSlug}
                    >
                      {checkingSlug ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Check className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                  
                  {/* Availability Status */}
                  {slugAvailable !== null && newSlug !== storeSlug && (
                    <div className={`flex items-center gap-2 text-sm ${slugAvailable ? 'text-primary' : 'text-destructive'}`}>
                      {slugAvailable ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>"{newSlug}" is available!</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-4 h-4" />
                          <span>"{newSlug}" is already taken</span>
                        </>
                      )}
                    </div>
                  )}
                  
                  <p className="text-xs text-muted-foreground">
                    Only lowercase letters, numbers, and hyphens allowed
                  </p>
                  
                  {newSlug !== storeSlug && slugAvailable && (
                    <Button 
                      onClick={saveNewSlug} 
                      disabled={savingSlug}
                      className="w-full"
                    >
                      {savingSlug ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        "Save New URL"
                      )}
                    </Button>
                  )}
                </div>
                
                {/* Custom Domain Section */}
                <div className="border-t border-border pt-6 space-y-3">
                  <Label className="text-sm font-medium">Custom Domain (Optional)</Label>
                  <Input 
                    placeholder="shop.yourdomain.com" 
                    value={newCustomDomain}
                    onChange={(e) => setNewCustomDomain(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Connect your own domain for a professional look
                  </p>
                  
                  {newCustomDomain && (
                    <div className="bg-secondary/50 rounded-lg p-4 space-y-2">
                      <h4 className="text-sm font-medium">DNS Configuration</h4>
                      <div className="text-xs text-muted-foreground space-y-1">
                        <p><strong>Type:</strong> CNAME</p>
                        <p><strong>Name:</strong> shop (or your subdomain)</p>
                        <p><strong>Value:</strong> your-lovable-app-domain</p>
                      </div>
                    </div>
                  )}
                  
                  <Button 
                    variant="outline"
                    onClick={saveCustomDomain} 
                    disabled={savingDomain || newCustomDomain === (customDomain || "")}
                    className="w-full"
                  >
                    {savingDomain ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Save Custom Domain"
                    )}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          
          {!isPublished && (
            <span className="text-xs bg-accent/20 text-accent px-2 py-1 rounded-full">
              Not Published
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
