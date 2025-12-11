import { OnboardingData } from "../OnboardingWizard";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { CreditCard, Banknote, Smartphone, CheckCircle, ExternalLink } from "lucide-react";

interface Props {
  data: OnboardingData;
  updateData: (updates: Partial<OnboardingData>) => void;
}

const PAYMENT_METHODS = [
  { id: "stripe", label: "Stripe", icon: CreditCard, description: "Accept cards globally" },
  { id: "razorpay", label: "Razorpay", icon: CreditCard, description: "Popular in India" },
  { id: "upi", label: "UPI", icon: Smartphone, description: "Instant bank transfers" },
  { id: "cod", label: "Cash on Delivery", icon: Banknote, description: "Pay on delivery" },
];

export function PaymentStep({ data, updateData }: Props) {
  const togglePaymentMethod = (methodId: string) => {
    const current = data.paymentMethods || [];
    if (current.includes(methodId)) {
      updateData({ paymentMethods: current.filter((m) => m !== methodId) });
    } else {
      updateData({ paymentMethods: [...current, methodId] });
    }
  };

  return (
    <Card className="p-6 md:p-8">
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-foreground mb-2">
            Set up payment methods
          </h2>
          <p className="text-muted-foreground">
            Choose how you want to accept payments
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PAYMENT_METHODS.map((method) => {
            const Icon = method.icon;
            const isSelected = (data.paymentMethods || []).includes(method.id);
            return (
              <button
                key={method.id}
                onClick={() => togglePaymentMethod(method.id)}
                className={cn(
                  "p-4 rounded-xl border-2 text-left transition-all",
                  isSelected
                    ? "border-primary bg-primary/5"
                    : "border-border bg-card hover:border-primary/30"
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center",
                        isSelected
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-medium text-foreground">
                        {method.label}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {method.description}
                      </p>
                    </div>
                  </div>
                  {isSelected && (
                    <CheckCircle className="w-5 h-5 text-primary" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {(data.paymentMethods || []).includes("stripe") && (
          <div className="p-4 bg-muted/50 rounded-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#635BFF] flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="font-medium text-foreground">
                    Connect Stripe
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    {data.stripeConnected
                      ? "Your Stripe account is connected"
                      : "Connect your Stripe account to accept payments"}
                  </p>
                </div>
              </div>
              {data.stripeConnected ? (
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                  Connected
                </span>
              ) : (
                <Button size="sm" className="gap-2">
                  Connect <ExternalLink className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        )}

        {(data.paymentMethods || []).includes("cod") && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
            <div className="flex items-start gap-3">
              <Banknote className="w-5 h-5 text-amber-600 mt-0.5" />
              <div>
                <p className="font-medium text-amber-900">
                  Cash on Delivery Settings
                </p>
                <p className="text-sm text-amber-700 mt-1">
                  You can set COD availability per product and add extra charges
                  in your store settings later.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-border">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-foreground">
                Enable partial payments
              </Label>
              <p className="text-xs text-muted-foreground">
                Allow customers to pay a deposit upfront
              </p>
            </div>
            <Switch />
          </div>
        </div>
      </div>
    </Card>
  );
}
