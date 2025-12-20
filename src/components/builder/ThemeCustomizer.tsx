import { useState, useEffect } from "react";
import { Palette, Type, Sparkles } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ThemeSettings {
  primaryColor: string;
  accentColor: string;
  fontFamily: string;
  borderRadius: string;
  buttonStyle: "rounded" | "pill" | "square";
}

interface ThemeCustomizerProps {
  settings: ThemeSettings;
  onUpdate: (settings: ThemeSettings) => void;
}

const COLOR_PRESETS = [
  { name: "Emerald", primary: "#10B981", accent: "#F59E0B" },
  { name: "Ocean", primary: "#0EA5E9", accent: "#8B5CF6" },
  { name: "Rose", primary: "#F43F5E", accent: "#EC4899" },
  { name: "Amber", primary: "#F59E0B", accent: "#EF4444" },
  { name: "Violet", primary: "#8B5CF6", accent: "#06B6D4" },
  { name: "Slate", primary: "#475569", accent: "#0EA5E9" },
];

const FONT_OPTIONS = [
  { value: "Inter", label: "Inter (Modern)" },
  { value: "Plus Jakarta Sans", label: "Jakarta Sans (Bold)" },
  { value: "DM Sans", label: "DM Sans (Clean)" },
  { value: "Poppins", label: "Poppins (Friendly)" },
];

const BUTTON_STYLES = [
  { value: "rounded", label: "Rounded", preview: "rounded-lg" },
  { value: "pill", label: "Pill", preview: "rounded-full" },
  { value: "square", label: "Square", preview: "rounded-none" },
];

export const ThemeCustomizer = ({ settings, onUpdate }: ThemeCustomizerProps) => {
  const [localSettings, setLocalSettings] = useState(settings);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const updateSetting = <K extends keyof ThemeSettings>(
    key: K,
    value: ThemeSettings[K]
  ) => {
    const updated = { ...localSettings, [key]: value };
    setLocalSettings(updated);
    onUpdate(updated);
  };

  const applyPreset = (preset: typeof COLOR_PRESETS[0]) => {
    const updated = {
      ...localSettings,
      primaryColor: preset.primary,
      accentColor: preset.accent,
    };
    setLocalSettings(updated);
    onUpdate(updated);
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="colors" className="w-full">
        <TabsList className="w-full grid grid-cols-3">
          <TabsTrigger value="colors" className="text-xs">
            <Palette className="w-3 h-3 mr-1" />
            Colors
          </TabsTrigger>
          <TabsTrigger value="typography" className="text-xs">
            <Type className="w-3 h-3 mr-1" />
            Fonts
          </TabsTrigger>
          <TabsTrigger value="style" className="text-xs">
            <Sparkles className="w-3 h-3 mr-1" />
            Style
          </TabsTrigger>
        </TabsList>

        <TabsContent value="colors" className="mt-4 space-y-4">
          {/* Color Presets */}
          <div>
            <Label className="text-xs text-muted-foreground mb-2 block">
              Quick Presets
            </Label>
            <div className="grid grid-cols-3 gap-2">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => applyPreset(preset)}
                  className="p-2 rounded-lg border border-border hover:border-primary/50 transition-all group"
                >
                  <div className="flex gap-1 mb-1">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: preset.primary }}
                    />
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: preset.accent }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground group-hover:text-foreground">
                    {preset.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Colors */}
          <div className="space-y-3">
            <div>
              <Label className="text-xs mb-1.5 block">Primary Color</Label>
              <div className="flex gap-2">
                <div
                  className="w-10 h-10 rounded-lg border border-border"
                  style={{ backgroundColor: localSettings.primaryColor }}
                />
                <Input
                  type="text"
                  value={localSettings.primaryColor}
                  onChange={(e) => updateSetting("primaryColor", e.target.value)}
                  className="flex-1 font-mono text-sm"
                  placeholder="#10B981"
                />
              </div>
            </div>
            <div>
              <Label className="text-xs mb-1.5 block">Accent Color</Label>
              <div className="flex gap-2">
                <div
                  className="w-10 h-10 rounded-lg border border-border"
                  style={{ backgroundColor: localSettings.accentColor }}
                />
                <Input
                  type="text"
                  value={localSettings.accentColor}
                  onChange={(e) => updateSetting("accentColor", e.target.value)}
                  className="flex-1 font-mono text-sm"
                  placeholder="#F59E0B"
                />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="typography" className="mt-4 space-y-4">
          <div>
            <Label className="text-xs text-muted-foreground mb-2 block">
              Font Family
            </Label>
            <div className="space-y-2">
              {FONT_OPTIONS.map((font) => (
                <button
                  key={font.value}
                  onClick={() => updateSetting("fontFamily", font.value)}
                  className={`w-full p-3 rounded-lg border text-left transition-all ${
                    localSettings.fontFamily === font.value
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                  style={{ fontFamily: font.value }}
                >
                  <span className="font-medium">{font.label}</span>
                  <p
                    className="text-xs text-muted-foreground mt-0.5"
                    style={{ fontFamily: font.value }}
                  >
                    The quick brown fox jumps
                  </p>
                </button>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="style" className="mt-4 space-y-4">
          <div>
            <Label className="text-xs text-muted-foreground mb-2 block">
              Button Style
            </Label>
            <div className="flex gap-2">
              {BUTTON_STYLES.map((style) => (
                <button
                  key={style.value}
                  onClick={() =>
                    updateSetting("buttonStyle", style.value as ThemeSettings["buttonStyle"])
                  }
                  className={`flex-1 p-2 border transition-all ${
                    localSettings.buttonStyle === style.value
                      ? "border-primary"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div
                    className={`w-full py-1.5 text-xs font-medium text-center ${style.preview}`}
                    style={{ backgroundColor: localSettings.primaryColor, color: "white" }}
                  >
                    Button
                  </div>
                  <span className="text-xs text-muted-foreground mt-1 block">
                    {style.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-xs text-muted-foreground mb-2 block">
              Border Radius
            </Label>
            <div className="flex gap-2">
              {["0", "0.5rem", "1rem", "1.5rem"].map((radius) => (
                <button
                  key={radius}
                  onClick={() => updateSetting("borderRadius", radius)}
                  className={`flex-1 p-2 border transition-all ${
                    localSettings.borderRadius === radius
                      ? "border-primary"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div
                    className="w-full aspect-video bg-primary/20"
                    style={{ borderRadius: radius }}
                  />
                </button>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export const defaultThemeSettings: ThemeSettings = {
  primaryColor: "#10B981",
  accentColor: "#F59E0B",
  fontFamily: "Inter",
  borderRadius: "0.75rem",
  buttonStyle: "rounded",
};

export type { ThemeSettings };
