import { OnboardingData } from "../OnboardingWizard";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Settings, Eye } from "lucide-react";

interface Props {
  data: OnboardingData;
  updateData: (updates: Partial<OnboardingData>) => void;
}

export function InvoiceStep({ data, updateData }: Props) {
  return (
    <Card className="p-4 md:p-8">
      <div className="space-y-5 md:space-y-6">
        <div>
          <h2 className="text-lg md:text-xl font-semibold text-foreground mb-2">
            Invoice automation
          </h2>
          <p className="text-sm md:text-base text-muted-foreground">
            Configure how invoices are generated and sent
          </p>
        </div>

        {/* Auto Generate Toggle */}
        <div className="p-4 bg-muted/50 rounded-xl">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 md:w-10 md:h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                <FileText className="w-4 h-4 md:w-5 md:h-5 text-primary" />
              </div>
              <div className="min-w-0">
                <Label className="text-foreground font-medium text-sm md:text-base">
                  Auto-generate invoices
                </Label>
                <p className="text-xs text-muted-foreground">
                  Automatically create invoices when orders are placed
                </p>
              </div>
            </div>
            <Switch
              checked={data.invoiceAutoGenerate}
              onCheckedChange={(checked) =>
                updateData({ invoiceAutoGenerate: checked })
              }
            />
          </div>
        </div>

        {/* Invoice Settings */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-3 md:mb-4">
            <Settings className="w-4 h-4 text-muted-foreground" />
            <span className="font-medium text-foreground text-sm md:text-base">
              Invoice Settings
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-foreground text-sm">Invoice Prefix</Label>
              <Input
                value={data.invoicePrefix}
                onChange={(e) =>
                  updateData({ invoicePrefix: e.target.value })
                }
                placeholder="INV-"
                className="mt-2 h-12 text-base"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Example: {data.invoicePrefix || "INV-"}001
              </p>
            </div>

            <div>
              <Label className="text-foreground text-sm">Starting Number</Label>
              <Input
                type="number"
                defaultValue="1"
                min="1"
                className="mt-2 h-12 text-base"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Invoice numbering starts from this
              </p>
            </div>
          </div>

          <div>
            <Label className="text-foreground text-sm">Invoice Footer Text</Label>
            <Textarea
              value={data.invoiceFooter}
              onChange={(e) => updateData({ invoiceFooter: e.target.value })}
              placeholder="Thank you for your business! For queries, contact support@yourstore.com"
              className="mt-2 resize-none text-base"
              rows={3}
            />
          </div>
        </div>

        {/* Email Settings */}
        <div className="pt-4 border-t border-border space-y-4">
          <h3 className="font-medium text-foreground text-sm md:text-base">
            Email Delivery
          </h3>

          <div className="grid grid-cols-1 gap-3 md:gap-4">
            <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-border">
              <div className="min-w-0">
                <p className="font-medium text-foreground text-xs md:text-sm">
                  Send invoice on order confirmation
                </p>
                <p className="text-[10px] md:text-xs text-muted-foreground">
                  Customer receives invoice immediately
                </p>
              </div>
              <Switch defaultChecked />
            </div>

            <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-border">
              <div className="min-w-0">
                <p className="font-medium text-foreground text-xs md:text-sm">
                  Send invoice on payment completion
                </p>
                <p className="text-[10px] md:text-xs text-muted-foreground">
                  For COD orders, sent after delivery
                </p>
              </div>
              <Switch />
            </div>

            <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-border">
              <div className="min-w-0">
                <p className="font-medium text-foreground text-xs md:text-sm">
                  Send copy to store email
                </p>
                <p className="text-[10px] md:text-xs text-muted-foreground">
                  Keep a copy of all invoices
                </p>
              </div>
              <Switch defaultChecked />
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl">
          <div className="flex items-center gap-2 text-primary mb-2">
            <Eye className="w-4 h-4" />
            <span className="font-medium text-sm">Invoice Preview</span>
          </div>
          <p className="text-xs md:text-sm text-muted-foreground">
            You can customize the invoice template design in store settings
            after completing onboarding.
          </p>
        </div>
      </div>
    </Card>
  );
}
