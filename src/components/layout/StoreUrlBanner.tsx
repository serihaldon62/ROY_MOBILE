import { useState } from "react";
import { Globe, Copy, Check, ExternalLink, Link2 } from "lucide-react";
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
import { getStoreDisplayUrl, getStoreUrl } from "@/hooks/useSubdomainStore";

interface StoreUrlBannerProps {
  storeSlug: string;
  customDomain?: string | null;
  domainVerified?: boolean;
  isPublished?: boolean;
}

export function StoreUrlBanner({ 
  storeSlug, 
  customDomain, 
  domainVerified,
  isPublished 
}: StoreUrlBannerProps) {
  const [copied, setCopied] = useState(false);
  const [showDomainDialog, setShowDomainDialog] = useState(false);
  
  // Use growglobal.cloud as the default domain
  const displayUrl = domainVerified && customDomain 
    ? customDomain 
    : getStoreDisplayUrl(storeSlug, domainVerified ? customDomain : null);
  const fullUrl = domainVerified && customDomain 
    ? `https://${customDomain}` 
    : getStoreUrl(storeSlug, domainVerified ? customDomain : null);
  
  const copyUrl = () => {
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    toast.success("Store URL copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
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
              href={fullUrl}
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
                {customDomain ? "Manage Domain" : "Connect Domain"}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Connect Custom Domain</DialogTitle>
                <DialogDescription>
                  Connect your own domain to make your store more professional
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4 py-4">
              <div className="space-y-2">
                  <Label>Your Free Subdomain</Label>
                  <div className="flex items-center gap-2">
                    <Input 
                      value={`${storeSlug}.growglobal.cloud`} 
                      readOnly 
                      className="bg-muted"
                    />
                    <Button variant="ghost" size="icon" onClick={copyUrl}>
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    This is your free store URL on growglobal.cloud
                  </p>
                </div>
                
                <div className="border-t border-border pt-4 space-y-2">
                  <Label>Custom Domain (Optional)</Label>
                  <Input 
                    placeholder="shop.yourdomain.com" 
                    defaultValue={customDomain || ""}
                  />
                  <p className="text-xs text-muted-foreground">
                    Point your domain's CNAME record to <code className="bg-muted px-1 rounded">growglobal.cloud</code>
                  </p>
                </div>
                
                <div className="bg-secondary/50 rounded-lg p-4 space-y-2">
                  <h4 className="text-sm font-medium">DNS Configuration for Custom Domain</h4>
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p><strong>Type:</strong> CNAME</p>
                    <p><strong>Name:</strong> shop (or your subdomain)</p>
                    <p><strong>Value:</strong> growglobal.cloud</p>
                  </div>
                </div>
                
                <Button className="w-full" disabled={!customDomain}>
                  Verify Domain
                </Button>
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