import { useState, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Upload, X, Sparkles, Check, AlertCircle, Loader2, Wand2, MessageCircle, CreditCard, Building2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface StoreBasicsStepProps {
  storeName: string;
  tagline: string;
  logoUrl: string | null;
  primaryColor: string;
  slug: string;
  whatsappNumber: string;
  usePlatformPayments: boolean;
  isSlugAvailable: boolean | null;
  isCheckingSlug: boolean;
  isGeneratingLogo: boolean;
  onUpdate: (data: { 
    storeName?: string; 
    tagline?: string; 
    logoUrl?: string | null; 
    primaryColor?: string;
    slug?: string;
    whatsappNumber?: string;
    usePlatformPayments?: boolean;
  }) => void;
  onLogoUpload: (file: File) => void;
  onCheckSlug: (slug: string) => void;
  onGenerateLogo: () => void;
}

const COLOR_PRESETS = [
  { name: "Purple", value: "#8B5CF6" },
  { name: "Blue", value: "#3B82F6" },
  { name: "Green", value: "#10B981" },
  { name: "Orange", value: "#F59E0B" },
  { name: "Pink", value: "#EC4899" },
  { name: "Red", value: "#EF4444" },
];

export function StoreBasicsStep({
  storeName,
  tagline,
  logoUrl,
  primaryColor,
  slug,
  whatsappNumber,
  usePlatformPayments,
  isSlugAvailable,
  isCheckingSlug,
  isGeneratingLogo,
  onUpdate,
  onLogoUpload,
  onCheckSlug,
  onGenerateLogo,
}: StoreBasicsStepProps) {
  const [dragOver, setDragOver] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onLogoUpload(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      onLogoUpload(file);
    }
  };

  const handleSlugChange = (value: string) => {
    // Sanitize slug: lowercase, alphanumeric and hyphens only
    const sanitized = value
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
    onUpdate({ slug: sanitized });
    if (sanitized.length >= 3) {
      onCheckSlug(sanitized);
    }
  };

  // Auto-generate slug from store name
  useEffect(() => {
    if (storeName && !slug) {
      const generated = storeName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      if (generated.length >= 3) {
        onUpdate({ slug: generated });
        onCheckSlug(generated);
      }
    }
  }, [storeName]);

  return (
    <div className="space-y-6 pb-2">
      <div className="text-center mb-6">
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-3">
          <Sparkles className="w-7 h-7 sm:w-8 sm:h-8 text-primary" />
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-foreground">Let's set up your store</h2>
        <p className="text-muted-foreground mt-1 text-sm sm:text-base">Start with the basics - we'll help with the rest</p>
      </div>

      {/* Store Name */}
      <div className="space-y-2">
        <Label htmlFor="storeName">Store Name *</Label>
        <Input
          id="storeName"
          placeholder="e.g., Artisan Treasures, Modern Essentials"
          value={storeName}
          onChange={(e) => onUpdate({ storeName: e.target.value })}
          className="text-base sm:text-lg min-h-[44px]"
        />
      </div>

      {/* Store Slug / URL */}
      <div className="space-y-2">
        <Label htmlFor="slug">Store URL *</Label>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <span className="text-xs sm:text-sm text-muted-foreground whitespace-nowrap">growglobal.fi/shop/</span>
          <div className="relative flex-1">
            <Input
              id="slug"
              placeholder="your-store-name"
              value={slug}
              onChange={(e) => handleSlugChange(e.target.value)}
              className={`pr-10 min-h-[44px] ${
                isSlugAvailable === true ? "border-green-500 focus-visible:ring-green-500" : 
                isSlugAvailable === false ? "border-destructive focus-visible:ring-destructive" : ""
              }`}
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              {isCheckingSlug ? (
                <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
              ) : isSlugAvailable === true ? (
                <Check className="w-4 h-4 text-green-500" />
              ) : isSlugAvailable === false ? (
                <AlertCircle className="w-4 h-4 text-destructive" />
              ) : null}
            </div>
          </div>
        </div>
        {slug.length > 0 && slug.length < 3 && (
          <p className="text-xs text-muted-foreground">Slug must be at least 3 characters</p>
        )}
        {isSlugAvailable === false && (
          <p className="text-xs text-destructive">This URL is already taken. Try a different one.</p>
        )}
        {isSlugAvailable === true && (
          <p className="text-xs text-green-600">This URL is available!</p>
        )}
      </div>

      {/* WhatsApp Number */}
      <div className="space-y-2">
        <Label htmlFor="whatsapp" className="flex items-center gap-2">
          <MessageCircle className="w-4 h-4 text-green-500" />
          WhatsApp Number *
        </Label>
        <Input
          id="whatsapp"
          placeholder="e.g., +1 234 567 8900"
          value={whatsappNumber}
          onChange={(e) => onUpdate({ whatsappNumber: e.target.value })}
          className="min-h-[44px]"
          type="tel"
        />
        <p className="text-xs text-muted-foreground">
          Customer enquiries and leads will be routed to this number
        </p>
      </div>

      {/* Tagline */}
      <div className="space-y-2">
        <Label htmlFor="tagline">
          Tagline <span className="text-muted-foreground text-xs sm:text-sm">(optional - AI will generate if empty)</span>
        </Label>
        <Input
          id="tagline"
          placeholder="e.g., Handcrafted with love, delivered with care"
          value={tagline}
          onChange={(e) => onUpdate({ tagline: e.target.value })}
          className="min-h-[44px]"
        />
      </div>

      {/* Logo Upload */}
      <div className="space-y-2">
        <Label>
          Logo <span className="text-muted-foreground text-xs sm:text-sm">(optional - AI will generate if empty)</span>
        </Label>
        {logoUrl ? (
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl border border-border overflow-hidden bg-secondary flex-shrink-0">
              <img src={logoUrl} alt="Store logo" className="w-full h-full object-contain" />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onUpdate({ logoUrl: null })}
              className="min-h-[44px] active:scale-[0.98] transition-transform"
            >
              <X className="w-4 h-4 mr-2" />
              Remove
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <div
              className={`border-2 border-dashed rounded-xl p-4 sm:p-6 text-center transition-colors ${
                dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
              }`}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
            >
              <Upload className="w-7 h-7 sm:w-8 sm:h-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-xs sm:text-sm text-muted-foreground mb-2">
                Drag and drop your logo, or tap to browse
              </p>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="logo-upload"
              />
              <Button variant="outline" size="sm" asChild className="min-h-[44px] active:scale-[0.98] transition-transform">
                <label htmlFor="logo-upload" className="cursor-pointer">
                  Choose File
                </label>
              </Button>
            </div>
            
            {/* AI Logo Generation */}
            <div className="text-center">
              <span className="text-xs sm:text-sm text-muted-foreground">or</span>
            </div>
            <Button
              variant="secondary"
              className="w-full min-h-[44px] active:scale-[0.98] transition-transform"
              onClick={onGenerateLogo}
              disabled={!storeName.trim() || isGeneratingLogo}
            >
              {isGeneratingLogo ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating Logo...
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4 mr-2" />
                  Generate Logo with AI
                </>
              )}
            </Button>
          </div>
        )}
      </div>

      {/* Primary Color */}
      <div className="space-y-3">
        <Label>Brand Color</Label>
        <div className="flex flex-wrap gap-3">
          {COLOR_PRESETS.map((color) => (
            <button
              key={color.value}
              type="button"
              className={`w-11 h-11 sm:w-10 sm:h-10 rounded-full border-2 transition-all active:scale-95 ${
                primaryColor === color.value
                  ? "border-foreground scale-110"
                  : "border-transparent hover:scale-105"
              }`}
              style={{ backgroundColor: color.value }}
              onClick={() => onUpdate({ primaryColor: color.value })}
              title={color.name}
            />
          ))}
          <div className="relative">
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => onUpdate({ primaryColor: e.target.value })}
              className="w-11 h-11 sm:w-10 sm:h-10 rounded-full cursor-pointer border-2 border-border"
            />
          </div>
        </div>
      </div>

      {/* Payment Collection Preference */}
      <div className="space-y-3">
        <Label className="flex items-center gap-2">
          <CreditCard className="w-4 h-4" />
          Payment Collection
        </Label>
        <RadioGroup
          value={usePlatformPayments ? "platform" : "own"}
          onValueChange={(value) => onUpdate({ usePlatformPayments: value === "platform" })}
          className="space-y-3"
        >
          <div 
            className={`flex items-start space-x-3 p-3 sm:p-4 border rounded-lg cursor-pointer transition-all active:scale-[0.99] ${
              usePlatformPayments ? "border-primary bg-primary/5" : "border-border hover:bg-secondary/50"
            }`}
            onClick={() => onUpdate({ usePlatformPayments: true })}
          >
            <RadioGroupItem value="platform" id="platform" className="mt-1 min-w-[20px] min-h-[20px]" />
            <div className="flex-1 min-w-0">
              <Label htmlFor="platform" className="cursor-pointer">
                <div className="flex items-center gap-2 font-medium text-sm sm:text-base">
                  <Building2 className="w-4 h-4 text-primary flex-shrink-0" />
                  <span>Let Grow Global collect payments</span>
                </div>
              </Label>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                We'll receive payments on your behalf and settle with you. Perfect for getting started quickly!
              </p>
            </div>
          </div>
          
          <div 
            className={`flex items-start space-x-3 p-3 sm:p-4 border rounded-lg cursor-pointer transition-all active:scale-[0.99] ${
              !usePlatformPayments ? "border-primary bg-primary/5" : "border-border hover:bg-secondary/50"
            }`}
            onClick={() => onUpdate({ usePlatformPayments: false })}
          >
            <RadioGroupItem value="own" id="own" className="mt-1 min-w-[20px] min-h-[20px]" />
            <div className="flex-1 min-w-0">
              <Label htmlFor="own" className="cursor-pointer">
                <div className="flex items-center gap-2 font-medium text-sm sm:text-base">
                  <CreditCard className="w-4 h-4 flex-shrink-0" />
                  <span>I have my own Stripe account</span>
                </div>
              </Label>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Receive payments directly to your Stripe account. You can configure your keys in Settings later.
              </p>
            </div>
          </div>
        </RadioGroup>
      </div>
    </div>
  );
}
