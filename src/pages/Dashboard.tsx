import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { 
  Plus,
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  MessageCircle,
  ChevronRight,
  Sparkles,
  Rocket,
  Globe,
  Loader2
} from "lucide-react";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { StoreUrlBanner } from "@/components/layout/StoreUrlBanner";
import { useStoreData } from "@/hooks/useStoreData";
import { useDashboardStats } from "@/hooks/useDashboardStats";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { formatDistanceToNow } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const Dashboard = () => {
  const { store, loading, onboardingPercentage, hasStore, refetch } = useStoreData();
  const { toast } = useToast();
  const [publishing, setPublishing] = useState(false);
  const { stats: dashboardStats, recentOrders, loading: statsLoading } = useDashboardStats(store?.id || null);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const stats = [
    { 
      label: "Total Revenue", 
      value: formatCurrency(dashboardStats.totalRevenue), 
      change: dashboardStats.revenueChange, 
      icon: DollarSign, 
      trend: dashboardStats.revenueChange >= 0 ? "up" : "down" 
    },
    { 
      label: "Orders", 
      value: dashboardStats.totalOrders.toString(), 
      change: dashboardStats.ordersChange, 
      icon: ShoppingCart, 
      trend: dashboardStats.ordersChange >= 0 ? "up" : "down" 
    },
    { 
      label: "Products", 
      value: dashboardStats.totalProducts.toString(), 
      change: 0, 
      icon: Package, 
      trend: "up" 
    },
    { 
      label: "Customers", 
      value: dashboardStats.totalCustomers.toString(), 
      change: dashboardStats.customersChange, 
      icon: Users, 
      trend: dashboardStats.customersChange >= 0 ? "up" : "down" 
    },
  ];

  const handlePublishToggle = async () => {
    if (!store?.id) return;
    
    setPublishing(true);
    try {
      const newStatus = !store.is_published;
      const { error } = await supabase
        .from("stores")
        .update({ is_published: newStatus })
        .eq("id", store.id);

      if (error) throw error;

      toast({
        title: newStatus ? "Store Published!" : "Store Unpublished",
        description: newStatus 
          ? "Your store is now live and accessible to customers." 
          : "Your store is now hidden from customers.",
      });
      
      refetch();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update store status. Please try again.",
      });
    } finally {
      setPublishing(false);
    }
  };

  if (loading || statsLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      <DashboardSidebar 
        onboardingCompleted={store?.onboarding_completed ?? false}
        onboardingPercentage={onboardingPercentage}
        storeName={store?.name}
        storeSlug={store?.slug}
      />

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        {/* Store URL Banner - show when onboarding completed */}
        {store?.onboarding_completed && store?.slug && store?.id && (
          <StoreUrlBanner 
            storeSlug={store.slug}
            storeId={store.id}
            customDomain={store.custom_domain}
            domainVerified={store.domain_verified ?? false}
            isPublished={store.is_published ?? false}
            onSlugUpdate={refetch}
          />
        )}

        {/* Header */}
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-foreground">Dashboard</h1>
              <p className="text-sm text-muted-foreground">{store?.name || "Welcome to GrowGlobal"}</p>
            </div>
          <div className="flex items-center gap-3">
              {/* Publish Toggle */}
              {store?.onboarding_completed && (
                <div className="flex items-center gap-3 px-4 py-2 bg-secondary/50 rounded-lg">
                  <Globe className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">
                    {store.is_published ? "Live" : "Draft"}
                  </span>
                  <Switch
                    checked={store.is_published ?? false}
                    onCheckedChange={handlePublishToggle}
                    disabled={publishing}
                  />
                  {publishing && <Loader2 className="w-4 h-4 animate-spin" />}
                </div>
              )}
              <Button variant="outline" size="sm" asChild>
                <Link to="/settings">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Connect WhatsApp
                </Link>
              </Button>
              <Button variant="hero" size="sm" asChild>
                <Link to="/builder">
                  <Plus className="w-4 h-4 mr-2" />
                  Edit Store
                </Link>
              </Button>
            </div>
          </div>
        </header>

        <div className="p-8">
          {/* Onboarding CTA - Show if no store or not completed */}
          {(!hasStore || !store?.onboarding_completed) && (
            <Card className="mb-8 border-primary/20 bg-gradient-to-r from-primary/5 via-primary/10 to-accent/5">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row items-start lg:items-center gap-6">
                  <div className="flex-shrink-0">
                    <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center">
                      <Rocket className="w-8 h-8 text-primary" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-foreground mb-2">
                      {hasStore ? "Complete Your Store Setup" : "Set Up Your Store"}
                    </h2>
                    <p className="text-muted-foreground mb-4">
                      {hasStore 
                        ? `You're ${onboardingPercentage}% done! Complete the setup to unlock all features and start selling.`
                        : "Get started with our guided wizard to configure your business, payments, and branding."
                      }
                    </p>
                    {hasStore && (
                      <div className="max-w-md mb-4">
                        <Progress value={onboardingPercentage} className="h-2" />
                      </div>
                    )}
                    <Button asChild size="lg">
                      <Link to="/onboarding">
                        <Sparkles className="w-4 h-4 mr-2" />
                        {hasStore ? "Continue Setup" : "Start Onboarding"}
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Stats Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-card rounded-xl border border-border p-6 hover:shadow-card transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <stat.icon className="w-5 h-5 text-primary" />
                  </div>
                  {stat.change !== 0 && (
                    <div className={`flex items-center gap-1 text-sm font-medium ${
                      stat.trend === "up" ? "text-primary" : "text-destructive"
                    }`}>
                      {stat.trend === "up" ? (
                        <TrendingUp className="w-4 h-4" />
                      ) : (
                        <TrendingDown className="w-4 h-4" />
                      )}
                      {stat.change > 0 ? '+' : ''}{stat.change}%
                    </div>
                  )}
                </div>
                <p className="font-display text-2xl font-bold text-foreground mb-1">
                  {stat.value}
                </p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Content Grid */}
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Recent Orders */}
            <div className="lg:col-span-2 bg-card rounded-xl border border-border">
              <div className="flex items-center justify-between p-6 border-b border-border">
                <h2 className="font-display font-semibold text-lg text-foreground">Recent Orders</h2>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/orders">
                    View All
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Link>
                </Button>
              </div>
              <div className="divide-y divide-border">
                {recentOrders.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">
                    <ShoppingCart className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p className="text-sm">No orders yet</p>
                    <p className="text-xs mt-1">Orders will appear here once customers start purchasing</p>
                  </div>
                ) : (
                  recentOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-4 hover:bg-secondary/30 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
                          <span className="text-sm font-medium text-foreground">
                            {order.customer_name.split(" ").map(n => n[0]).join("").toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{order.customer_name}</p>
                          <p className="text-sm text-muted-foreground">
                            #{order.id.slice(0, 8)} • {formatDistanceToNow(new Date(order.created_at), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-foreground">{formatCurrency(order.total)}</p>
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                          order.status === "shipped" ? "bg-primary/10 text-primary" :
                          order.status === "processing" ? "bg-accent/10 text-accent" :
                          order.status === "packed" ? "bg-secondary text-secondary-foreground" :
                          order.status === "delivered" ? "bg-green-100 text-green-700" :
                          "bg-muted text-muted-foreground"
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="space-y-6">
              {/* Product limit warning */}
              <div className="bg-accent/10 rounded-xl p-6 border border-accent/20">
                <h3 className="font-semibold text-foreground mb-2">Free Plan</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  You're using 2 of 2 free products. Upgrade to add more.
                </p>
                <div className="w-full h-2 rounded-full bg-background mb-4">
                  <div className="w-full h-full rounded-full gradient-accent" />
                </div>
                <Button variant="accent" size="sm" className="w-full">
                  Upgrade to Growth
                </Button>
              </div>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button variant="outline" size="sm" className="w-full justify-start" asChild>
                    <Link to="/products/new">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Product
                    </Link>
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start" asChild>
                    <Link to="/builder">
                      <Sparkles className="w-4 h-4 mr-2" />
                      Edit Storefront
                    </Link>
                  </Button>
                  <Button variant="outline" size="sm" className="w-full justify-start" asChild>
                    <Link to="/analytics">
                      <TrendingUp className="w-4 h-4 mr-2" />
                      View Analytics
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
