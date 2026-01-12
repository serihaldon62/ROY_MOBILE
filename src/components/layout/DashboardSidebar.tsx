import { Link, useLocation } from "react-router-dom";
import { 
  Rocket, 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  BarChart3, 
  Settings, 
  MessageCircle,
  ExternalLink,
  Sparkles,
  BookOpen,
  Users,
  Video,
  Wallet,
  ArrowRightLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { OnboardingChecklist } from "./OnboardingChecklist";
import { useLanguage } from "@/lib/i18n/LanguageContext";

interface DashboardSidebarProps {
  onboardingCompleted?: boolean;
  onboardingPercentage?: number;
  storeName?: string;
  storeSlug?: string;
  store?: {
    business_type: string | null;
    niches: string[] | null;
    catalog_method: string | null;
    payment_methods: string[] | null;
    delivery_partners: string[] | null;
    gst_registered: boolean | null;
    logo_url: string | null;
    primary_color: string | null;
    social_connections_configured: boolean | null;
    ai_setup_completed: boolean | null;
  } | null;
}

type TranslationKeyType = 'dashboardTitle' | 'storeBuilder' | 'productsNav' | 'storeReels' | 'ordersNav' | 'findLeads' | 'ledgerNav' | 'analyticsNav' | 'whatsappNav' | 'settingsNav' | 'wallet' | 'migrate';

const sidebarItems: { icon: any; labelKey: TranslationKeyType; href: string }[] = [
  { icon: LayoutDashboard, labelKey: "dashboardTitle", href: "/dashboard" },
  { icon: Rocket, labelKey: "storeBuilder", href: "/builder" },
  { icon: Package, labelKey: "productsNav", href: "/products" },
  { icon: Video, labelKey: "storeReels", href: "/store-reels" },
  { icon: ShoppingCart, labelKey: "ordersNav", href: "/orders" },
  { icon: Wallet, labelKey: "wallet", href: "/wallet" },
  { icon: ArrowRightLeft, labelKey: "migrate", href: "/migrate" },
  { icon: Users, labelKey: "findLeads", href: "/leads" },
  { icon: BookOpen, labelKey: "ledgerNav", href: "/ledger" },
  { icon: BarChart3, labelKey: "analyticsNav", href: "/analytics" },
  { icon: MessageCircle, labelKey: "whatsappNav", href: "/settings" },
  { icon: Settings, labelKey: "settingsNav", href: "/settings" },
];

export function DashboardSidebar({ 
  onboardingCompleted = false, 
  onboardingPercentage = 0,
  storeName,
  storeSlug,
  store
}: DashboardSidebarProps) {
  const location = useLocation();
  const { t } = useLanguage();
  const currentPath = location.pathname;
  const storeUrl = storeSlug ? `https://${storeSlug}.growglobal.cloud` : undefined;

  // Show checklist if AI setup done but onboarding not completed
  const showChecklist = store?.ai_setup_completed && !onboardingCompleted;

  return (
    <aside className="w-64 bg-card border-r border-border hidden lg:flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-border">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 gradient-primary rounded-lg flex items-center justify-center shadow-soft">
            <Rocket className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-xl text-foreground">
            Grow<span className="text-gradient">Global</span>
          </span>
        </Link>
      </div>

      {/* Onboarding Progress - show if not using AI flow */}
      {!onboardingCompleted && !showChecklist && (
        <div className="p-4 border-b border-border">
          <Link to="/onboarding" className="block">
            <div className="bg-primary/10 rounded-lg p-4 hover:bg-primary/15 transition-colors">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <span className="text-sm font-medium text-foreground">{t('dashboardSetupStore')}</span>
              </div>
              <Progress value={onboardingPercentage} className="h-2 mb-2" />
              <p className="text-xs text-muted-foreground">
                {onboardingPercentage}% {t('dashboardComplete')}
              </p>
            </div>
          </Link>
        </div>
      )}

      {/* Checklist for AI-created stores */}
      {showChecklist && <OnboardingChecklist store={store} />}

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-1">
          {sidebarItems.map((item) => {
            const isActive = currentPath === item.href || 
              (item.href !== '/dashboard' && currentPath.startsWith(item.href));
            
            return (
              <li key={item.labelKey}>
                <Link
                  to={item.href}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 ${
                    isActive
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  {t(item.labelKey)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Store preview link */}
      <div className="p-4 border-t border-border">
        {storeUrl ? (
          <a 
            href={storeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between w-full px-4 py-2 text-sm font-medium rounded-lg border border-border hover:bg-secondary transition-colors"
          >
            {storeName ? `View ${storeName}` : "View Store"}
            <ExternalLink className="w-4 h-4" />
          </a>
        ) : (
          <Button variant="outline" size="sm" className="w-full justify-between" asChild>
            <Link to="/onboarding">
              Create Store
              <ExternalLink className="w-4 h-4" />
            </Link>
          </Button>
        )}
      </div>
    </aside>
  );
}
