import { OnboardingData } from "../OnboardingWizard";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { FileCheck, AlertCircle, Info, Building2 } from "lucide-react";

interface Props {
  data: OnboardingData;
  updateData: (updates: Partial<OnboardingData>) => void;
}

export function GSTStep({ data, updateData }: Props) {
  const validateGST = (gst: string) => {
    // Support both Indian GST and EU VAT formats
    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    const vatRegex = /^[A-Z]{2}[0-9A-Z]{2,13}$/;
    return gstRegex.test(gst) || vatRegex.test(gst);
  };

  const isValidGST = data.gstNumber ? validateGST(data.gstNumber) : true;

  return (
    <Card className="p-4 md:p-8">
      <div className="space-y-5 md:space-y-6">
        <div>
          <h2 className="text-lg md:text-xl font-semibold text-foreground mb-2">
            VAT / GST Registration
          </h2>
          <p className="text-sm md:text-base text-muted-foreground">
            Let us know if you're a registered business
          </p>
        </div>

        {/* Main Question */}
        <div className="p-5 md:p-6 bg-muted/50 rounded-xl border border-border">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Building2 className="w-6 h-6 md:w-7 md:h-7 text-primary" />
              </div>
              <div className="min-w-0">
                <Label className="text-foreground font-semibold text-base md:text-lg">
                  Are you a VAT/GST registered business?
                </Label>
                <p className="text-sm text-muted-foreground mt-1">
                  Toggle on if you have a VAT or GST registration number
                </p>
              </div>
            </div>
            <Switch
              checked={data.gstRegistered}
              onCheckedChange={(checked) =>
                updateData({ gstRegistered: checked, gstNumber: checked ? data.gstNumber : "" })
              }
              className="scale-125"
            />
          </div>
        </div>

        {/* GST Number Input - Only show if registered */}
        {data.gstRegistered && (
          <div className="space-y-4 animate-in slide-in-from-top-2 duration-300">
            <div className="p-4 md:p-5 bg-card rounded-xl border border-border">
              <Label className="text-foreground text-sm font-medium flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-primary" />
                VAT/GST Registration Number
              </Label>
              <Input
                value={data.gstNumber}
                onChange={(e) =>
                  updateData({ gstNumber: e.target.value.toUpperCase() })
                }
                placeholder="Enter your VAT/GST number"
                className={cn(
                  "mt-3 font-mono h-12 text-base",
                  data.gstNumber && !isValidGST && "border-destructive"
                )}
                maxLength={20}
                autoComplete="off"
              />
              {data.gstNumber && !isValidGST && (
                <p className="text-xs text-destructive mt-2 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Please enter a valid VAT/GST number
                </p>
              )}
              {data.gstNumber && isValidGST && (
                <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                  <FileCheck className="w-3 h-3" />
                  Valid format
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-2">
                Examples: 22AAAAA0000A1Z5 (India), FI12345678 (EU)
              </p>
            </div>
          </div>
        )}

        {/* Info Box - Show when not registered */}
        {!data.gstRegistered && (
          <div className="p-4 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-xl">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium text-blue-900 dark:text-blue-100 text-sm md:text-base">
                  Not registered yet?
                </p>
                <p className="text-xs md:text-sm text-blue-700 dark:text-blue-300 mt-1">
                  No problem! You can still sell products and add your VAT/GST 
                  number later in settings when you're ready.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}