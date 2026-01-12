import { OnboardingData } from "../OnboardingWizard";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Store, ShoppingBag, Utensils, Shirt, Laptop, Sparkles } from "lucide-react";

interface Props {
  data: OnboardingData;
  updateData: (updates: Partial<OnboardingData>) => void;
}

const BUSINESS_TYPES = [
  { id: "retail", label: "Retail Store", icon: Store, description: "Physical products, general merchandise" },
  { id: "fashion", label: "Fashion & Apparel", icon: Shirt, description: "Clothing, accessories, footwear" },
  { id: "food", label: "Food & Beverages", icon: Utensils, description: "Restaurant, bakery, grocery" },
  { id: "electronics", label: "Electronics", icon: Laptop, description: "Gadgets, appliances, tech" },
  { id: "beauty", label: "Beauty & Wellness", icon: Sparkles, description: "Cosmetics, skincare, health" },
  { id: "other", label: "Other", icon: ShoppingBag, description: "Custom business type" },
];

export function BusinessTypeStep({ data, updateData }: Props) {
  return (
    <Card className="p-4 md:p-8">
      <div className="space-y-6">
        <div>
          <h2 className="text-lg md:text-xl font-semibold text-foreground mb-2">
            What type of business are you?
          </h2>
          <p className="text-sm md:text-base text-muted-foreground">
            This helps us customize your store experience
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
          {BUSINESS_TYPES.map((type) => {
            const Icon = type.icon;
            const isSelected = data.businessType === type.id;
            return (
              <button
                key={type.id}
                onClick={() => updateData({ businessType: type.id })}
                className={cn(
                  "p-3 md:p-4 rounded-xl border-2 text-left transition-all hover:border-primary/50 min-h-[100px] md:min-h-[120px] active:scale-[0.98]",
                  isSelected
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                    : "border-border bg-card hover:bg-accent/50"
                )}
              >
                <div
                  className={cn(
                    "w-9 h-9 md:w-10 md:h-10 rounded-lg flex items-center justify-center mb-2 md:mb-3",
                    isSelected
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  <Icon className="w-4 h-4 md:w-5 md:h-5" />
                </div>
                <h3 className="font-medium text-foreground text-xs md:text-sm">
                  {type.label}
                </h3>
                <p className="text-[10px] md:text-xs text-muted-foreground mt-0.5 md:mt-1 line-clamp-2">
                  {type.description}
                </p>
              </button>
            );
          })}
        </div>

        <div className="pt-4 border-t border-border">
          <Label htmlFor="businessName" className="text-foreground">
            Business Name *
          </Label>
          <Input
            id="businessName"
            placeholder="Enter your business name"
            value={data.businessName}
            onChange={(e) => updateData({ businessName: e.target.value })}
            className="mt-2 h-12 text-base"
            autoComplete="organization"
          />
          <p className="text-xs text-muted-foreground mt-1">
            This will appear on your storefront and invoices
          </p>
        </div>
      </div>
    </Card>
  );
}
