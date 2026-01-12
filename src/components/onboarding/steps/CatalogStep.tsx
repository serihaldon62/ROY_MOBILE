import { OnboardingData } from "../OnboardingWizard";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Upload, FileSpreadsheet, PenTool, Wand2, CheckCircle } from "lucide-react";
import { useState } from "react";

interface Props {
  data: OnboardingData;
  updateData: (updates: Partial<OnboardingData>) => void;
}

const CATALOG_METHODS = [
  {
    id: "upload",
    label: "Upload CSV/Excel",
    icon: FileSpreadsheet,
    description: "Import products from a spreadsheet",
    recommended: true,
  },
  {
    id: "manual",
    label: "Add Manually",
    icon: PenTool,
    description: "Add products one by one",
  },
  {
    id: "ai",
    label: "AI-Assisted",
    icon: Wand2,
    description: "Let AI help create your catalog",
    badge: "Beta",
  },
  {
    id: "later",
    label: "Skip for Now",
    icon: Upload,
    description: "Set up products later",
  },
];

export function CatalogStep({ data, updateData }: Props) {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      updateData({ catalogFile: e.dataTransfer.files[0] });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      updateData({ catalogFile: e.target.files[0] });
    }
  };

  return (
    <Card className="p-4 md:p-8">
      <div className="space-y-5 md:space-y-6">
        <div>
          <h2 className="text-lg md:text-xl font-semibold text-foreground mb-2">
            How would you like to add your catalog?
          </h2>
          <p className="text-sm md:text-base text-muted-foreground">
            Choose the method that works best for you
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
          {CATALOG_METHODS.map((method) => {
            const Icon = method.icon;
            const isSelected = data.catalogMethod === method.id;
            return (
              <button
                key={method.id}
                onClick={() => updateData({ catalogMethod: method.id })}
                className={cn(
                  "p-4 rounded-xl border-2 text-left transition-all relative min-h-[80px] active:scale-[0.98]",
                  isSelected
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                    : "border-border bg-card hover:border-primary/30"
                )}
              >
                {method.recommended && (
                  <span className="absolute -top-2 -right-2 px-2 py-0.5 bg-green-500 text-white text-xs rounded-full">
                    Recommended
                  </span>
                )}
                {method.badge && (
                  <span className="absolute -top-2 -right-2 px-2 py-0.5 bg-primary text-primary-foreground text-xs rounded-full">
                    {method.badge}
                  </span>
                )}
                <div className="flex items-start gap-3 md:gap-4">
                  <div
                    className={cn(
                      "w-9 h-9 md:w-10 md:h-10 rounded-lg flex items-center justify-center shrink-0",
                      isSelected
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    <Icon className="w-4 h-4 md:w-5 md:h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-medium text-foreground text-sm md:text-base">
                      {method.label}
                    </h3>
                    <p className="text-xs md:text-sm text-muted-foreground mt-0.5 md:mt-1">
                      {method.description}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {data.catalogMethod === "upload" && (
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={cn(
              "border-2 border-dashed rounded-xl p-6 md:p-8 text-center transition-all",
              dragActive
                ? "border-primary bg-primary/5"
                : "border-border bg-muted/30"
            )}
          >
            {data.catalogFile ? (
              <div className="flex flex-col items-center gap-3">
                <CheckCircle className="w-10 h-10 md:w-12 md:h-12 text-green-500" />
                <p className="font-medium text-foreground text-sm md:text-base truncate max-w-full px-2">
                  {data.catalogFile.name}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => updateData({ catalogFile: undefined })}
                  className="min-h-[44px]"
                >
                  Remove
                </Button>
              </div>
            ) : (
              <>
                <Upload className="w-10 h-10 md:w-12 md:h-12 text-muted-foreground mx-auto mb-3 md:mb-4" />
                <p className="text-foreground font-medium mb-1 text-sm md:text-base">
                  Drag & drop your file here
                </p>
                <p className="text-xs md:text-sm text-muted-foreground mb-4">
                  Supports CSV, XLS, XLSX files
                </p>
                <label>
                  <input
                    type="file"
                    accept=".csv,.xls,.xlsx"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <Button variant="outline" asChild className="min-h-[44px]">
                    <span>Browse Files</span>
                  </Button>
                </label>
              </>
            )}
          </div>
        )}

        {data.catalogMethod === "ai" && (
          <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl">
            <div className="flex items-start gap-3">
              <Wand2 className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-foreground text-sm md:text-base">
                  AI-Assisted Catalog Creation
                </p>
                <p className="text-xs md:text-sm text-muted-foreground mt-1">
                  Our AI will help you generate product descriptions, suggest
                  categories, and optimize your catalog for better discoverability.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
