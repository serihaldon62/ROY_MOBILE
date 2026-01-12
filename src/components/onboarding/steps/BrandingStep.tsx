import { OnboardingData } from "../OnboardingWizard";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Upload, Palette, Type, X } from "lucide-react";
import { useState, useEffect } from "react";

interface Props {
  data: OnboardingData;
  updateData: (updates: Partial<OnboardingData>) => void;
}

const COLOR_PRESETS = [
  { name: "Purple", value: "#8B5CF6" },
  { name: "Blue", value: "#3B82F6" },
  { name: "Green", value: "#10B981" },
  { name: "Orange", value: "#F97316" },
  { name: "Pink", value: "#EC4899" },
  { name: "Red", value: "#EF4444" },
  { name: "Teal", value: "#14B8A6" },
  { name: "Indigo", value: "#6366F1" },
];

export function BrandingStep({ data, updateData }: Props) {
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  // Initialize with existing logo URL from database
  useEffect(() => {
    if (data.logoUrl && !logoPreview) {
      setLogoPreview(data.logoUrl);
    }
  }, [data.logoUrl]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      updateData({ logo: file, logoUrl: undefined }); // Clear logoUrl when uploading new
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleRemoveLogo = () => {
    setLogoPreview(null);
    updateData({ logo: undefined, logoUrl: undefined });
  };

  const currentLogo = logoPreview || data.logoUrl;

  return (
    <Card className="p-4 md:p-8">
      <div className="space-y-5 md:space-y-6">
        <div>
          <h2 className="text-lg md:text-xl font-semibold text-foreground mb-2">
            Brand your store
          </h2>
          <p className="text-sm md:text-base text-muted-foreground">
            Make your store uniquely yours
          </p>
        </div>

        {/* Logo Upload */}
        <div>
          <Label className="text-foreground mb-3 block">Store Logo</Label>
          <div className="flex items-start gap-4 md:gap-6">
            <div className="relative flex-shrink-0">
              <label className="cursor-pointer">
                <div
                  className={cn(
                    "w-20 h-20 md:w-24 md:h-24 rounded-xl border-2 border-dashed flex items-center justify-center transition-all active:scale-95",
                    currentLogo
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50 bg-muted/30"
                  )}
                >
                  {currentLogo ? (
                    <img
                      src={currentLogo}
                      alt="Logo preview"
                      className="w-full h-full object-contain rounded-xl"
                    />
                  ) : (
                    <Upload className="w-6 h-6 md:w-8 md:h-8 text-muted-foreground" />
                  )}
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="hidden"
                />
              </label>
              {currentLogo && (
                <button
                  onClick={handleRemoveLogo}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center hover:bg-destructive/90 transition-colors"
                  type="button"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-foreground font-medium">
                {currentLogo ? "Logo uploaded" : "Upload your logo"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Recommended: 512x512px, PNG or SVG
              </p>
              <p className="text-xs text-muted-foreground">
                Max file size: 2MB
              </p>
              {data.logoUrl && !data.logo && (
                <p className="text-xs text-primary mt-1">
                  ✓ AI-generated logo loaded
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Store Name & Tagline */}
        <div className="space-y-4">
          <div>
            <Label className="text-foreground flex items-center gap-2">
              <Type className="w-4 h-4" />
              Store Name
            </Label>
            <Input
              value={data.storeName}
              onChange={(e) => updateData({ storeName: e.target.value })}
              placeholder="My Awesome Store"
              className="mt-2 h-12 text-base"
              autoComplete="organization"
            />
          </div>

          <div>
            <Label className="text-foreground">Tagline</Label>
            <Input
              value={data.tagline}
              onChange={(e) => updateData({ tagline: e.target.value })}
              placeholder="Quality products, delivered fast"
              className="mt-2 h-12 text-base"
            />
            <p className="text-xs text-muted-foreground mt-1">
              A short description that appears below your store name
            </p>
          </div>
        </div>

        {/* Primary Color */}
        <div>
          <Label className="text-foreground flex items-center gap-2 mb-3">
            <Palette className="w-4 h-4" />
            Primary Brand Color
          </Label>
          <div className="flex flex-wrap gap-2 md:gap-3">
            {COLOR_PRESETS.map((color) => (
              <button
                key={color.value}
                onClick={() => updateData({ primaryColor: color.value })}
                className={cn(
                  "w-10 h-10 md:w-10 md:h-10 rounded-full transition-all active:scale-90",
                  data.primaryColor === color.value
                    ? "ring-2 ring-offset-2 ring-primary scale-110"
                    : "hover:scale-105"
                )}
                style={{ backgroundColor: color.value }}
                title={color.name}
                type="button"
              />
            ))}
            <label className="relative">
              <input
                type="color"
                value={data.primaryColor}
                onChange={(e) => updateData({ primaryColor: e.target.value })}
                className="absolute inset-0 opacity-0 cursor-pointer w-10 h-10"
              />
              <div className="w-10 h-10 rounded-full border-2 border-dashed border-border flex items-center justify-center text-muted-foreground hover:border-primary/50 transition-all">
                +
              </div>
            </label>
          </div>
        </div>

        {/* Preview */}
        <div className="p-4 md:p-6 rounded-xl bg-gradient-to-br from-background to-muted/50 border border-border">
          <p className="text-xs text-muted-foreground mb-3 md:mb-4 uppercase tracking-wider">
            Preview
          </p>
          <div className="flex items-center gap-3 md:gap-4">
            {currentLogo ? (
              <img
                src={currentLogo}
                alt="Logo"
                className="w-12 h-12 md:w-16 md:h-16 rounded-xl object-contain flex-shrink-0"
              />
            ) : (
              <div
                className="w-12 h-12 md:w-16 md:h-16 rounded-xl flex items-center justify-center text-white text-xl md:text-2xl font-bold flex-shrink-0"
                style={{ backgroundColor: data.primaryColor }}
              >
                {data.storeName?.[0]?.toUpperCase() || "S"}
              </div>
            )}
            <div className="min-w-0">
              <h3
                className="text-lg md:text-xl font-bold truncate"
                style={{ color: data.primaryColor }}
              >
                {data.storeName || "Your Store Name"}
              </h3>
              <p className="text-xs md:text-sm text-muted-foreground truncate">
                {data.tagline || "Your tagline goes here"}
              </p>
            </div>
          </div>
          <div className="mt-3 md:mt-4 flex gap-2 flex-wrap">
            <button
              className="px-3 md:px-4 py-2 rounded-lg text-white text-xs md:text-sm font-medium"
              style={{ backgroundColor: data.primaryColor }}
              type="button"
            >
              Shop Now
            </button>
            <button
              className="px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm font-medium border"
              style={{
                borderColor: data.primaryColor,
                color: data.primaryColor,
              }}
              type="button"
            >
              Browse Catalog
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
}