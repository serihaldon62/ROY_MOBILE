import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { 
  Rocket, 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  BarChart3, 
  Settings, 
  MessageCircle,
  Sparkles,
  BookOpen,
  Users,
  Video,
  Wallet,
  ArrowRightLeft,
  LogOut,
  Brain,
  Leaf,
  Menu,
  X,
  Megaphone,
  MapPin
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { OnboardingChecklist } from "./OnboardingChecklist";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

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

type TranslationKeyType = 'dashboardTitle' | 'storeBuilder' | 'productsNav' | 'storeReels' | 'ordersNav' | 'findLeads' | 'ledgerNav' | 'analyticsNav' | 'whatsappNav' | 'settingsNav' | 'wallet' | 'migrate' | 'aiHelper' | 'wellBeing' | 'socialAds' | 'locateLocally';

const sidebarItems: { icon: any; labelKey: TranslationKeyType; href: string }[] = [
  { icon: LayoutDashboard, labelKey: "dashboardTitle", href: "/dashboard" },
  { icon: Brain, labelKey: "aiHelper", href: "/ai-helper" },
  { icon: MapPin, labelKey: "locateLocally", href: "/marketplace" },
  { icon: Rocket, labelKey: "storeBuilder", href: "/builder" },
  { icon: Package, labelKey: "productsNav", href: "/products" },
  { icon: Video, labelKey: "storeReels", href: "/store-reels" },
  // { icon: Megaphone, labelKey: "socialAds", href: "/social-ads" }, // Hidden temporarily - re-enable when ready
  { icon: ShoppingCart, labelKey: "ordersNav", href: "/orders" },
  { icon: Wallet, labelKey: "wallet", href: "/wallet" },
  { icon: ArrowRightLeft, labelKey: "migrate", href: "/migrate" },
  { icon: Users, labelKey: "findLeads", href: "/leads" },
  { icon: BookOpen, labelKey: "ledgerNav", href: "/ledger" },
  { icon: BarChart3, labelKey: "analyticsNav", href: "/analytics" },
  { icon: MessageCircle, labelKey: "whatsappNav", href: "/settings" },
  { icon: Leaf, labelKey: "wellBeing", href: "/well-being" },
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
  const navigate = useNavigate();
  const { t } = useLanguage();
  const currentPath = location.pathname;
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Failed to sign out");
    } else {
      navigate("/");
    }
  };

  // Show checklist if AI setup done but onboarding not completed
  const showChecklist = store?.ai_setup_completed && !onboardingCompleted;

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
    <>
      {/* Logo */}
      <div className="p-6 border-b border-border">
        <Link to="/" className="flex items-center gap-2" onClick={() => setMobileOpen(false)}>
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
        <div className={isMobile ? "p-3 border-b border-border" : "p-4 border-b border-border"}>
          <Link to="/onboarding" className="block" onClick={() => setMobileOpen(false)}>
            <div className="bg-primary/10 rounded-lg p-3 hover:bg-primary/15 transition-colors">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <span className={isMobile ? "text-xs font-medium text-foreground" : "text-sm font-medium text-foreground"}>
                  {t('dashboardSetupStore')}
                </span>
              </div>
              <Progress value={onboardingPercentage} className="h-1.5 mb-1" />
              <p className="text-xs text-muted-foreground">
                {onboardingPercentage}% {t('dashboardComplete')}
              </p>
            </div>
          </Link>
        </div>
      )}

      {/* Checklist for AI-created stores - collapsed on mobile */}
      {showChecklist && (
        <OnboardingChecklist 
          store={store} 
          collapsed={isMobile}
          onItemClick={() => setMobileOpen(false)}
        />
      )}

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-1">
          {sidebarItems.map((item) => {
            const isActive = currentPath === item.href || 
              (item.href !== '/dashboard' && currentPath.startsWith(item.href));
            
            return (
              <li key={item.labelKey}>
                <Link
                  to={item.href}
                  onClick={() => setMobileOpen(false)}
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

      {/* Sign Out */}
      <div className="p-4 border-t border-border">
        <Button 
          variant="outline" 
          size="sm" 
          className="w-full justify-between text-muted-foreground hover:text-foreground"
          onClick={handleSignOut}
        >
          Sign Out
          <LogOut className="w-4 h-4" />
        </Button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="w-64 bg-card border-r border-border hidden lg:flex flex-col">
        <SidebarContent isMobile={false} />
      </aside>

      {/* Mobile Header with Hamburger */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-lg border-b border-border">
        <div className="flex items-center justify-between px-4 py-3 safe-area-top">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="min-w-[44px] min-h-[44px]">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[280px] p-0 flex flex-col">
              <SidebarContent isMobile={true} />
            </SheetContent>
          </Sheet>
          
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 gradient-primary rounded-lg flex items-center justify-center">
              <Rocket className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-lg text-foreground">
              Grow<span className="text-gradient">Global</span>
            </span>
          </Link>
          
          <div className="w-11" /> {/* Spacer for centering */}
        </div>
      </div>
    </>
  );
}
