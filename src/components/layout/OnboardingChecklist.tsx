import { Link } from "react-router-dom";
import { Check, Circle, CreditCard, Truck, Receipt, FileText, Palette, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface OnboardingChecklistProps {
  store: {
    business_type: string | null;
    niches: string[] | null;
    catalog_method: string | null;
    payment_methods: string[] | null;
    delivery_partners: string[] | null;
    gst_registered: boolean | null;
    logo_url: string | null;
    primary_color: string | null;
    social_connections_configured: boolean | null;
  } | null;
}

interface ChecklistItem {
  id: string;
  label: string;
  icon: React.ElementType;
  completed: boolean;
  href: string;
}

export function OnboardingChecklist({ store }: OnboardingChecklistProps) {
  if (!store) return null;

  const checklistItems: ChecklistItem[] = [
    {
      id: "payments",
      label: "Set up payments",
      icon: CreditCard,
      completed: (store.payment_methods?.length ?? 0) > 0,
      href: "/onboarding?step=3",
    },
    {
      id: "delivery",
      label: "Configure delivery",
      icon: Truck,
      completed: (store.delivery_partners?.length ?? 0) > 0,
      href: "/onboarding?step=4",
    },
    {
      id: "invoicing",
      label: "Invoice settings",
      icon: Receipt,
      completed: true, // Has defaults
      href: "/onboarding?step=5",
    },
    {
      id: "gst",
      label: "GST/Tax details",
      icon: FileText,
      completed: store.gst_registered !== null,
      href: "/onboarding?step=6",
    },
    {
      id: "branding",
      label: "Brand & logo",
      icon: Palette,
      completed: !!store.logo_url || !!store.primary_color,
      href: "/onboarding?step=7",
    },
    {
      id: "socials",
      label: "Connect socials",
      icon: Share2,
      completed: store.social_connections_configured ?? false,
      href: "/onboarding?step=8",
    },
  ];

  const completedCount = checklistItems.filter((item) => item.completed).length;
  const totalCount = checklistItems.length;
  const allCompleted = completedCount === totalCount;

  if (allCompleted) return null;

  return (
    <div className="p-4 border-b border-border">
      <div className="bg-secondary/50 rounded-lg p-3">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Setup Checklist
          </span>
          <span className="text-xs font-medium text-primary">
            {completedCount}/{totalCount}
          </span>
        </div>
        <ul className="space-y-1">
          {checklistItems.map((item) => (
            <li key={item.id}>
              <Link
                to={item.href}
                className={cn(
                  "flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors",
                  item.completed
                    ? "text-muted-foreground"
                    : "text-foreground hover:bg-primary/10 hover:text-primary"
                )}
              >
                {item.completed ? (
                  <Check className="w-4 h-4 text-primary flex-shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                )}
                <span className={cn(item.completed && "line-through")}>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
