import { OnboardingData } from "../OnboardingWizard";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Check,
  AlertCircle,
  ChevronRight,
  Store,
  Target,
  Package,
  CreditCard,
  Truck,
  FileText,
  Receipt,
  Palette,
  MessageCircle,
} from "lucide-react";

interface Props {
  data: OnboardingData;
  goToStep: (step: number) => void;
}

const NICHES_MAP: Record<string, string> = {
  handmade: "Handmade & Crafts",
  organic: "Organic & Natural",
  vintage: "Vintage & Antique",
  luxury: "Luxury & Premium",
  budget: "Budget Friendly",
  eco: "Eco-Friendly",
  local: "Local & Regional",
  imported: "Imported Goods",
  customizable: "Customizable Products",
  subscription: "Subscription Based",
  seasonal: "Seasonal Items",
  wholesale: "Wholesale & Bulk",
};

const BUSINESS_TYPES_MAP: Record<string, string> = {
  retail: "Retail Store",
  fashion: "Fashion & Apparel",
  food: "Food & Beverages",
  electronics: "Electronics",
  beauty: "Beauty & Wellness",
  other: "Other",
};

export function ReviewStep({ data, goToStep }: Props) {
  const sections = [
    {
      title: "Business Type",
      icon: Store,
      step: 0,
      status: data.businessType && data.businessName ? "complete" : "incomplete",
      summary: data.businessType
        ? `${BUSINESS_TYPES_MAP[data.businessType]} - ${data.businessName}`
        : "Not configured",
    },
    {
      title: "Your Niche",
      icon: Target,
      step: 1,
      status: data.niche && data.niche.length > 0 ? "complete" : "optional",
      summary:
        data.niche && data.niche.length > 0
          ? data.niche.map((n) => NICHES_MAP[n]).join(", ")
          : "No niches selected",
    },
    {
      title: "Catalog",
      icon: Package,
      step: 2,
      status: data.catalogMethod ? "complete" : "incomplete",
      summary: data.catalogMethod
        ? data.catalogMethod === "upload"
          ? `File upload${data.catalogFile ? ` - ${data.catalogFile.name}` : ""}`
          : data.catalogMethod === "manual"
          ? "Manual entry"
          : data.catalogMethod === "ai"
          ? "AI-assisted"
          : "Skipped for now"
        : "Not configured",
    },
    {
      title: "Payments",
      icon: CreditCard,
      step: 3,
      status:
        data.paymentMethods && data.paymentMethods.length > 0
          ? "complete"
          : "incomplete",
      summary:
        data.paymentMethods && data.paymentMethods.length > 0
          ? data.paymentMethods
              .map((m) => m.charAt(0).toUpperCase() + m.slice(1))
              .join(", ")
          : "No payment methods",
    },
    {
      title: "Delivery",
      icon: Truck,
      step: 4,
      status:
        data.selfDelivery ||
        (data.deliveryPartners && data.deliveryPartners.length > 0)
          ? "complete"
          : "incomplete",
      summary: data.selfDelivery
        ? `Self delivery${
            data.deliveryPartners?.length
              ? ` + ${data.deliveryPartners.length} partners`
              : ""
          }`
        : data.deliveryPartners?.length
        ? `${data.deliveryPartners.length} delivery partners`
        : "Not configured",
    },
    {
      title: "Invoicing",
      icon: FileText,
      step: 5,
      status: "complete",
      summary: data.invoiceAutoGenerate
        ? `Auto-generate with prefix: ${data.invoicePrefix}`
        : "Manual invoicing",
    },
    {
      title: "GST Settings",
      icon: Receipt,
      step: 6,
      status: data.gstRegistered
        ? data.gstNumber
          ? "complete"
          : "incomplete"
        : "optional",
      summary: data.gstRegistered
        ? data.gstNumber
          ? `GSTIN: ${data.gstNumber}`
          : "GST number required"
        : "Not GST registered",
    },
    {
      title: "Branding",
      icon: Palette,
      step: 7,
      status: data.storeName ? "complete" : "incomplete",
      summary: data.storeName
        ? `${data.storeName}${data.tagline ? ` - "${data.tagline}"` : ""}`
        : "Not configured",
    },
    {
      title: "Social Connections",
      icon: MessageCircle,
      step: 8,
      status: data.whatsappCommunityLink || data.instagramHandle || data.facebookPageId ? "complete" : "optional",
      summary: [
        data.whatsappCommunityLink && "WhatsApp",
        data.instagramHandle && "Instagram",
        data.facebookPageId && "Facebook",
      ].filter(Boolean).join(", ") || "No socials connected (optional)",
    },
  ];

  const incompleteCount = sections.filter(
    (s) => s.status === "incomplete"
  ).length;

  return (
    <Card className="p-4 md:p-8">
      <div className="space-y-5 md:space-y-6">
        <div>
          <h2 className="text-lg md:text-xl font-semibold text-foreground mb-2">
            Review your setup
          </h2>
          <p className="text-sm md:text-base text-muted-foreground">
            Make sure everything looks good before launching
          </p>
        </div>

        {incompleteCount > 0 && (
          <div className="p-3 md:p-4 bg-amber-50 border border-amber-200 rounded-xl">
            <div className="flex items-center gap-2 text-amber-800">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span className="font-medium text-sm md:text-base">
                {incompleteCount} section{incompleteCount > 1 ? "s" : ""} need
                attention
              </span>
            </div>
          </div>
        )}

        <div className="space-y-2 md:space-y-3">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <button
                key={section.title}
                onClick={() => goToStep(section.step)}
                className="w-full p-3 md:p-4 rounded-xl border border-border bg-card hover:bg-accent/50 transition-all text-left active:scale-[0.99] min-h-[68px]"
              >
                <div className="flex items-center gap-3 md:gap-4">
                  <div
                    className={cn(
                      "w-9 h-9 md:w-10 md:h-10 rounded-lg flex items-center justify-center flex-shrink-0",
                      section.status === "complete"
                        ? "bg-green-100 text-green-600"
                        : section.status === "incomplete"
                        ? "bg-amber-100 text-amber-600"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {section.status === "complete" ? (
                      <Check className="w-4 h-4 md:w-5 md:h-5" />
                    ) : section.status === "incomplete" ? (
                      <AlertCircle className="w-4 h-4 md:w-5 md:h-5" />
                    ) : (
                      <Icon className="w-4 h-4 md:w-5 md:h-5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-foreground text-sm md:text-base">
                      {section.title}
                    </h3>
                    <p className="text-xs md:text-sm text-muted-foreground truncate">
                      {section.summary}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Store Preview Card */}
        <div className="p-4 md:p-6 rounded-xl bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20">
          <p className="text-xs text-primary uppercase tracking-wider mb-3 md:mb-4">
            Your Store Preview
          </p>
          <div className="flex items-center gap-3 md:gap-4">
            <div
              className="w-12 h-12 md:w-16 md:h-16 rounded-xl flex items-center justify-center text-white text-xl md:text-2xl font-bold flex-shrink-0"
              style={{ backgroundColor: data.primaryColor || "#8B5CF6" }}
            >
              {data.storeName?.[0]?.toUpperCase() || "S"}
            </div>
            <div className="min-w-0">
              <h3
                className="text-lg md:text-xl font-bold truncate"
                style={{ color: data.primaryColor || "#8B5CF6" }}
              >
                {data.storeName || "Your Store Name"}
              </h3>
              <p className="text-xs md:text-sm text-muted-foreground truncate">
                {data.tagline || "Your tagline goes here"}
              </p>
              {data.businessType && (
                <span className="inline-block mt-1 px-2 py-0.5 bg-muted rounded text-[10px] md:text-xs text-muted-foreground">
                  {BUSINESS_TYPES_MAP[data.businessType]}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
