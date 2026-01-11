import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAffiliate } from "@/hooks/useAffiliate";
import { AffiliateProducts } from "@/components/affiliate/AffiliateProducts";
import { AffiliateOrders } from "@/components/affiliate/AffiliateOrders";
import { AffiliateCommissions } from "@/components/affiliate/AffiliateCommissions";
import { AffiliateLiveStream } from "@/components/affiliate/AffiliateLiveStream";
import { 
  LayoutDashboard, 
  Package, 
  Video, 
  ShoppingCart, 
  DollarSign,
  TrendingUp,
  MousePointerClick,
  Users,
  LogOut
} from "lucide-react";

export default function AffiliateDashboard() {
  const navigate = useNavigate();
  const { affiliate, links, commissions, isLoading } = useAffiliate();
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate("/affiliate");
      }
    };
    checkAuth();
  }, [navigate]);

  useEffect(() => {
    if (!isLoading && !affiliate) {
      navigate("/affiliate");
    }
  }, [affiliate, isLoading, navigate]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/affiliate");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!affiliate) {
    return null;
  }

  const pendingCommissions = commissions.filter(c => c.status === "pending");
  const paidCommissions = commissions.filter(c => c.status === "paid");
  const totalPending = pendingCommissions.reduce((sum, c) => sum + c.commission_amount, 0);
  const totalPaid = paidCommissions.reduce((sum, c) => sum + c.commission_amount, 0);

  const stats = [
    {
      title: "Total Earnings",
      value: `₹${affiliate.total_earnings.toFixed(2)}`,
      icon: DollarSign,
      description: "Lifetime earnings"
    },
    {
      title: "Pending Payout",
      value: `₹${totalPending.toFixed(2)}`,
      icon: TrendingUp,
      description: `${pendingCommissions.length} orders pending`
    },
    {
      title: "Total Clicks",
      value: affiliate.total_clicks.toString(),
      icon: MousePointerClick,
      description: "On your affiliate links"
    },
    {
      title: "Total Orders",
      value: affiliate.total_orders.toString(),
      icon: ShoppingCart,
      description: "Conversions from your links"
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-foreground">Affiliate Dashboard</h1>
            <Badge variant={affiliate.status === "approved" ? "default" : "secondary"}>
              {affiliate.status}
            </Badge>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-muted-foreground">
              Referral Code: <span className="font-mono font-bold text-foreground">{affiliate.referral_code}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={handleSignOut}>
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5 mb-6">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="products" className="flex items-center gap-2">
              <Package className="w-4 h-4" />
              <span className="hidden sm:inline">Products</span>
            </TabsTrigger>
            <TabsTrigger value="live" className="flex items-center gap-2">
              <Video className="w-4 h-4" />
              <span className="hidden sm:inline">Go Live</span>
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">Orders</span>
            </TabsTrigger>
            <TabsTrigger value="commissions" className="flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              <span className="hidden sm:inline">Commissions</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {stats.map((stat, index) => (
                <Card key={index}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardDescription>{stat.title}</CardDescription>
                      <stat.icon className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stat.value}</div>
                    <p className="text-xs text-muted-foreground">{stat.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Quick Actions */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Get started with your affiliate journey</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button className="w-full" onClick={() => setActiveTab("products")}>
                    <Package className="w-4 h-4 mr-2" />
                    Browse Products
                  </Button>
                  <Button className="w-full" variant="secondary" onClick={() => setActiveTab("live")}>
                    <Video className="w-4 h-4 mr-2" />
                    Start Live Selling
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Your Links</CardTitle>
                  <CardDescription>{links.length} active affiliate links</CardDescription>
                </CardHeader>
                <CardContent>
                  {links.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      No affiliate links yet. Browse products to generate your first link!
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {links.slice(0, 3).map((link) => (
                        <div key={link.id} className="flex items-center justify-between text-sm">
                          <span className="truncate">{link.product?.name || "Product"}</span>
                          <Badge variant="secondary">{link.clicks} clicks</Badge>
                        </div>
                      ))}
                      {links.length > 3 && (
                        <Button variant="link" size="sm" onClick={() => setActiveTab("products")}>
                          View all {links.length} links
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="products">
            <AffiliateProducts />
          </TabsContent>

          <TabsContent value="live">
            <AffiliateLiveStream affiliateId={affiliate.id} />
          </TabsContent>

          <TabsContent value="orders">
            <AffiliateOrders />
          </TabsContent>

          <TabsContent value="commissions">
            <AffiliateCommissions />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
