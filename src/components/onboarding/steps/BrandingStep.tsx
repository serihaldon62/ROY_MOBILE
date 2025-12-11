import { OnboardingData } from "../OnboardingWizard";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Upload, Palette, Type } from "lucide-react";
import { useState } from "react";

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

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      updateData({ logo: file });
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  return (
    <Card className="p-6 md:p-8">
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-2">
            Brand your store
          </h2>
          <p className="text-muted-foreground">
            Make your store uniquely yours
          </p>
        </div>

        {/* Logo Upload */}
        <div>
          <Label className="text-foreground mb-3 block">Store Logo</Label>
          <div className="flex items-start gap-6">
            <label className="cursor-pointer">
              <div
                className={cn(
                  "w-24 h-24 rounded-xl border-2 border-dashed flex items-center justify-center transition-all",
                  logoPreview
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50 bg-muted/30"
                )}
              >
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="Logo preview"
                    className="w-full h-full object-contain rounded-xl"
                  />
                ) : (
                  <Upload className="w-8 h-8 text-muted-foreground" />
                )}
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoChange}
                className="hidden"
              />
            </label>
            <div className="flex-1">
              <p className="text-sm text-foreground font-medium">
                Upload your logo
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Recommended: 512x512px, PNG or SVG
              </p>
              <p className="text-xs text-muted-foreground">
                Max file size: 2MB
              </p>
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
              className="mt-2"
            />
          </div>

          <div>
            <Label className="text-foreground">Tagline</Label>
            <Input
              value={data.tagline}
              onChange={(e) => updateData({ tagline: e.target.value })}
              placeholder="Quality products, delivered fast"
              className="mt-2"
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
          <div className="flex flex-wrap gap-3">
            {COLOR_PRESETS.map((color) => (
              <button
                key={color.value}
                onClick={() => updateData({ primaryColor: color.value })}
                className={cn(
                  "w-10 h-10 rounded-full transition-all",
                  data.primaryColor === color.value
                    ? "ring-2 ring-offset-2 ring-primary scale-110"
                    : "hover:scale-105"
                )}
                style={{ backgroundColor: color.value }}
                title={color.name}
              />
            ))}
            <label className="relative">
              <input
                type="color"
                value={data.primaryColor}
                onChange={(e) => updateData({ primaryColor: e.target.value })}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <div className="w-10 h-10 rounded-full border-2 border-dashed border-border flex items-center justify-center text-muted-foreground hover:border-primary/50 transition-all">
                +
              </div>
            </label>
          </div>
        </div>

        {/* Preview */}
        <div className="p-6 rounded-xl bg-gradient-to-br from-background to-muted/50 border border-border">
          <p className="text-xs text-muted-foreground mb-4 uppercase tracking-wider">
            Preview
          </p>
          <div className="flex items-center gap-4">
            {logoPreview ? (
              <img
                src={logoPreview}
                alt="Logo"
                className="w-16 h-16 rounded-xl object-contain"
              />
            ) : (
              <div
                className="w-16 h-16 rounded-xl flex items-center justify-center text-white text-2xl font-bold"
                style={{ backgroundColor: data.primaryColor }}
              >
                {data.storeName?.[0]?.toUpperCase() || "S"}
              </div>
            )}
            <div>
              <h3
                className="text-xl font-bold"
                style={{ color: data.primaryColor }}
              >
                {data.storeName || "Your Store Name"}
              </h3>
              <p className="text-sm text-muted-foreground">
                {data.tagline || "Your tagline goes here"}
              </p>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              className="px-4 py-2 rounded-lg text-white text-sm font-medium"
              style={{ backgroundColor: data.primaryColor }}
            >
              Shop Now
            </button>
            <button
              className="px-4 py-2 rounded-lg text-sm font-medium border"
              style={{
                borderColor: data.primaryColor,
                color: data.primaryColor,
              }}
            >
              Browse Catalog
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
}
