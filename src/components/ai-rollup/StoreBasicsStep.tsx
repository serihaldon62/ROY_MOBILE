import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Upload, X, Sparkles } from "lucide-react";

interface StoreBasicsStepProps {
  storeName: string;
  tagline: string;
  logoUrl: string | null;
  primaryColor: string;
  onUpdate: (data: { storeName?: string; tagline?: string; logoUrl?: string | null; primaryColor?: string }) => void;
  onLogoUpload: (file: File) => void;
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
  onUpdate,
  onLogoUpload,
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

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-4">
          <Sparkles className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold text-foreground">Let's set up your store</h2>
        <p className="text-muted-foreground mt-2">Start with the basics - we'll help with the rest</p>
      </div>

      {/* Store Name */}
      <div className="space-y-2">
        <Label htmlFor="storeName">Store Name *</Label>
        <Input
          id="storeName"
          placeholder="e.g., Artisan Treasures, Modern Essentials"
          value={storeName}
          onChange={(e) => onUpdate({ storeName: e.target.value })}
          className="text-lg"
        />
      </div>

      {/* Tagline */}
      <div className="space-y-2">
        <Label htmlFor="tagline">
          Tagline <span className="text-muted-foreground text-sm">(optional - AI will generate if empty)</span>
        </Label>
        <Input
          id="tagline"
          placeholder="e.g., Handcrafted with love, delivered with care"
          value={tagline}
          onChange={(e) => onUpdate({ tagline: e.target.value })}
        />
      </div>

      {/* Logo Upload */}
      <div className="space-y-2">
        <Label>
          Logo <span className="text-muted-foreground text-sm">(optional)</span>
        </Label>
        {logoUrl ? (
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-xl border border-border overflow-hidden bg-secondary">
              <img src={logoUrl} alt="Store logo" className="w-full h-full object-contain" />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onUpdate({ logoUrl: null })}
            >
              <X className="w-4 h-4 mr-2" />
              Remove
            </Button>
          </div>
        ) : (
          <div
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
              dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
            }`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
          >
            <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm text-muted-foreground mb-2">
              Drag and drop your logo, or click to browse
            </p>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              id="logo-upload"
            />
            <Button variant="outline" size="sm" asChild>
              <label htmlFor="logo-upload" className="cursor-pointer">
                Choose File
              </label>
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
              className={`w-10 h-10 rounded-full border-2 transition-all ${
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
              className="w-10 h-10 rounded-full cursor-pointer border-2 border-border"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
