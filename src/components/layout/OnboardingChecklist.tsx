import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Circle, CreditCard, Truck, Receipt, FileText, Palette, Share2, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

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
  collapsed?: boolean;
  onItemClick?: () => void;
}

interface ChecklistItem {
  id: string;
  label: string;
  icon: React.ElementType;
  completed: boolean;
  href: string;
}

export function OnboardingChecklist({ store, collapsed = false, onItemClick }: OnboardingChecklistProps) {
  const [isExpanded, setIsExpanded] = useState(false);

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
  const progressPercentage = Math.round((completedCount / totalCount) * 100);

  if (allCompleted) return null;

  // Collapsed view for mobile - just show progress bar with expand option
  if (collapsed) {
    return (
      <div className="p-3 border-b border-border">
        <button 
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full bg-secondary/50 rounded-lg p-3 hover:bg-secondary/70 transition-colors"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Setup
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-primary">
                {progressPercentage}%
              </span>
              {isExpanded ? (
                <ChevronUp className="w-4 h-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              )}
            </div>
          </div>
          <Progress value={progressPercentage} className="h-1.5" />
        </button>
        
        {isExpanded && (
          <ul className="mt-2 space-y-1">
            {checklistItems.filter(item => !item.completed).slice(0, 3).map((item) => (
              <li key={item.id}>
                <Link
                  to={item.href}
                  onClick={onItemClick}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-md text-sm text-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                >
                  <Circle className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                  <span className="text-xs">{item.label}</span>
                </Link>
              </li>
            ))}
            {checklistItems.filter(item => !item.completed).length > 3 && (
              <li>
                <Link
                  to="/onboarding"
                  onClick={onItemClick}
                  className="flex items-center gap-2 px-2 py-1 text-xs text-primary hover:underline"
                >
                  +{checklistItems.filter(item => !item.completed).length - 3} more
                </Link>
              </li>
            )}
          </ul>
        )}
      </div>
    );
  }

  // Full view for desktop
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
                onClick={onItemClick}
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
