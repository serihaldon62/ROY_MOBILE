import { useState } from "react";
import { X, Monitor, Tablet, Smartphone, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionRenderer } from "./SectionRenderer";
import { SectionContent } from "./SectionSettings";

interface Section {
  id: string;
  type: string;
  label: string;
  content?: SectionContent;
}

interface StorefrontPreviewProps {
  sections: Section[];
  onClose: () => void;
}

export const StorefrontPreview = ({ sections, onClose }: StorefrontPreviewProps) => {
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");

  const viewportWidth = {
    desktop: "100%",
    tablet: "768px",
    mobile: "375px",
  };

  const viewportHeight = {
    desktop: "100%",
    tablet: "1024px",
    mobile: "812px",
  };

  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex flex-col">
      {/* Preview Header */}
      <header className="bg-card border-b border-border px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <h2 className="font-display font-semibold text-foreground">
            Live Preview
          </h2>
          <div className="h-6 w-px bg-border" />
          <div className="flex items-center gap-1 bg-secondary rounded-lg p-1">
            <button
              onClick={() => setViewport("desktop")}
              className={`p-2 rounded-md transition-colors ${
                viewport === "desktop"
                  ? "bg-background shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title="Desktop view"
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewport("tablet")}
              className={`p-2 rounded-md transition-colors ${
                viewport === "tablet"
                  ? "bg-background shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title="Tablet view"
            >
              <Tablet className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewport("mobile")}
              className={`p-2 rounded-md transition-colors ${
                viewport === "mobile"
                  ? "bg-background shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              title="Mobile view"
            >
              <Smartphone className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-2">
            <ExternalLink className="w-4 h-4" />
            Open in New Tab
          </Button>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Preview Content */}
      <div className="flex-1 overflow-auto p-8 bg-muted flex items-start justify-center">
        <div
          className={`bg-background rounded-xl shadow-elevated overflow-hidden transition-all duration-300 ${
            viewport === "mobile" ? "rounded-[2.5rem]" : ""
          }`}
          style={{
            width: viewportWidth[viewport],
            maxWidth: viewportWidth[viewport],
            minHeight: viewport === "mobile" ? viewportHeight.mobile : "600px",
          }}
        >
          {/* Mobile notch simulation */}
          {viewport === "mobile" && (
            <div className="relative">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-foreground rounded-b-2xl z-10" />
            </div>
          )}

          {/* Sections */}
          <div className={`${viewport === "mobile" ? "pt-8" : ""}`}>
            {sections.length === 0 ? (
              <div className="h-96 flex items-center justify-center text-muted-foreground">
                <p>No sections added yet</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {sections.map((section) => (
                  <div key={section.id} className="p-6">
                    <SectionRenderer section={section} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Mobile home indicator */}
          {viewport === "mobile" && (
            <div className="p-4 flex justify-center">
              <div className="w-32 h-1 bg-foreground/20 rounded-full" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};