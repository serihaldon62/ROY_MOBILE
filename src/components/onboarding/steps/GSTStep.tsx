import { OnboardingData } from "../OnboardingWizard";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { FileCheck, AlertCircle, Calculator, Info } from "lucide-react";

interface Props {
  data: OnboardingData;
  updateData: (updates: Partial<OnboardingData>) => void;
}

export function GSTStep({ data, updateData }: Props) {
  const validateGST = (gst: string) => {
    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    return gstRegex.test(gst);
  };

  const isValidGST = data.gstNumber ? validateGST(data.gstNumber) : true;

  return (
    <Card className="p-6 md:p-8">
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-2">
            GST & Tax Settings
          </h2>
          <p className="text-muted-foreground">
            Configure your tax compliance settings
          </p>
        </div>

        {/* GST Registration Toggle */}
        <div className="p-4 bg-muted/50 rounded-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <FileCheck className="w-5 h-5 text-primary" />
              </div>
              <div>
                <Label className="text-foreground font-medium">
                  GST Registered Business
                </Label>
                <p className="text-xs text-muted-foreground">
                  Enable if you have a GST registration number
                </p>
              </div>
            </div>
            <Switch
              checked={data.gstRegistered}
              onCheckedChange={(checked) =>
                updateData({ gstRegistered: checked })
              }
            />
          </div>
        </div>

        {data.gstRegistered && (
          <div className="space-y-4">
            <div>
              <Label className="text-foreground">GSTIN Number *</Label>
              <Input
                value={data.gstNumber}
                onChange={(e) =>
                  updateData({ gstNumber: e.target.value.toUpperCase() })
                }
                placeholder="22AAAAA0000A1Z5"
                className={cn(
                  "mt-2 font-mono",
                  data.gstNumber && !isValidGST && "border-destructive"
                )}
                maxLength={15}
              />
              {data.gstNumber && !isValidGST && (
                <p className="text-xs text-destructive mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Invalid GST format
                </p>
              )}
              {data.gstNumber && isValidGST && (
                <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                  <FileCheck className="w-3 h-3" />
                  Valid GST format
                </p>
              )}
            </div>

            <div>
              <Label className="text-foreground">Legal Business Name</Label>
              <Input
                placeholder="As registered with GST"
                className="mt-2"
              />
            </div>

            <div>
              <Label className="text-foreground">Business Address</Label>
              <Input
                placeholder="Registered business address"
                className="mt-2"
              />
            </div>
          </div>
        )}

        {/* HSN Codes */}
        <div className="pt-4 border-t border-border">
          <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Calculator className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <Label className="text-foreground font-medium">
                  Enable HSN/SAC Codes
                </Label>
                <p className="text-xs text-muted-foreground">
                  Add tax classification codes to products
                </p>
              </div>
            </div>
            <Switch
              checked={data.hsnCodes}
              onCheckedChange={(checked) => updateData({ hsnCodes: checked })}
            />
          </div>
        </div>

        {/* Tax Rate Selection */}
        <div>
          <Label className="text-foreground mb-3 block">
            Default Tax Rate
          </Label>
          <div className="grid grid-cols-4 gap-3">
            {[0, 5, 12, 18, 28].map((rate) => (
              <button
                key={rate}
                className={cn(
                  "p-3 rounded-lg border-2 text-center transition-all",
                  "border-border bg-card hover:border-primary/30"
                )}
              >
                <span className="text-lg font-bold text-foreground">
                  {rate}%
                </span>
                <p className="text-xs text-muted-foreground">GST</p>
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            You can set different rates per product later
          </p>
        </div>

        {/* Info Box */}
        {!data.gstRegistered && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <p className="font-medium text-blue-900">
                  Not GST Registered?
                </p>
                <p className="text-sm text-blue-700 mt-1">
                  You can still sell products. GST registration is required
                  only if your annual turnover exceeds ₹40 lakhs (₹20 lakhs
                  for special category states).
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
