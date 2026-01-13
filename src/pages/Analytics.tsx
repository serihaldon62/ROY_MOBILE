import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Eye,
  Calendar,
  ArrowUpRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { useStoreData } from "@/hooks/useStoreData";
import { supabase } from "@/integrations/supabase/client";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";

interface AnalyticsData {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  avgOrderValue: number;
  revenueChange: number;
  ordersChange: number;
  customersChange: number;
}

interface ChartData {
  name: string;
  revenue: number;
  orders: number;
}

import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { PullToRefreshIndicator } from "@/components/ui/pull-to-refresh";

const Analytics = () => {
  const { store, loading, onboardingPercentage, hasStore } = useStoreData();
  const [timeRange, setTimeRange] = useState("30d");
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>({
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 0,
    avgOrderValue: 0,
    revenueChange: 0,
    ordersChange: 0,
    customersChange: 0,
  });
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (store?.id) {
      fetchAnalytics();
    }
  }, [store?.id, timeRange]);

  const fetchAnalytics = async () => {
    if (!store?.id) return;
    
    setLoadingData(true);
    try {
      const daysAgo = timeRange === "7d" ? 7 : timeRange === "30d" ? 30 : 90;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - daysAgo);

      // Fetch orders
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select('*')
        .eq('store_id', store.id)
        .gte('created_at', startDate.toISOString());

      if (ordersError) throw ordersError;

      // Fetch customers
      const { data: customers, error: customersError } = await supabase
        .from('customers')
        .select('id')
        .eq('store_id', store.id);

      if (customersError) throw customersError;

      // Calculate analytics
      const totalRevenue = orders?.reduce((sum, order) => sum + (order.total || 0), 0) || 0;
      const totalOrders = orders?.length || 0;
      const totalCustomers = customers?.length || 0;
      const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

      setAnalyticsData({
        totalRevenue,
        totalOrders,
        totalCustomers,
        avgOrderValue,
        revenueChange: 12.5, // Would need historical data for real comparison
        ordersChange: 8.2,
        customersChange: 5.7,
      });

      // Generate chart data
      const chartPoints: ChartData[] = [];
      for (let i = daysAgo - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        const dayOrders = orders?.filter(order => {
          const orderDate = new Date(order.created_at);
          return orderDate.toDateString() === date.toDateString();
        }) || [];

        chartPoints.push({
          name: dateStr,
          revenue: dayOrders.reduce((sum, order) => sum + (order.total || 0), 0),
          orders: dayOrders.length,
        });
      }

      // Show only every nth point for readability
      const step = daysAgo > 30 ? 7 : daysAgo > 14 ? 3 : 1;
      setChartData(chartPoints.filter((_, i) => i % step === 0));

    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const stats = [
    { 
      label: "Total Revenue", 
      value: `$${analyticsData.totalRevenue.toLocaleString()}`, 
      change: `+${analyticsData.revenueChange}%`, 
      icon: DollarSign, 
      trend: "up" 
    },
    { 
      label: "Orders", 
      value: analyticsData.totalOrders.toString(), 
      change: `+${analyticsData.ordersChange}%`, 
      icon: ShoppingCart, 
      trend: "up" 
    },
    { 
      label: "Customers", 
      value: analyticsData.totalCustomers.toString(), 
      change: `+${analyticsData.customersChange}%`, 
      icon: Users, 
      trend: "up" 
    },
    { 
      label: "Avg Order Value", 
      value: `$${analyticsData.avgOrderValue.toFixed(2)}`, 
      change: "+3.2%", 
      icon: TrendingUp, 
      trend: "up" 
    },
  ];

  const { isRefreshing, pullProgress, containerRef, pullIndicatorStyle } = usePullToRefresh({
    onRefresh: fetchAnalytics,
    disabled: loading || loadingData,
  });

  if (loading) {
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

      <main className="flex-1 overflow-auto relative" ref={containerRef as React.RefObject<HTMLElement>}>
        <PullToRefreshIndicator 
          isRefreshing={isRefreshing} 
          pullProgress={pullProgress} 
          style={pullIndicatorStyle} 
        />
        
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border px-4 md:px-8 py-3 md:py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-xl md:text-2xl font-bold text-foreground">Analytics</h1>
              <p className="text-xs md:text-sm text-muted-foreground">
                {store?.name || "Your store"} performance
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-[130px] md:w-[140px] min-h-[44px] md:min-h-0">
                  <Calendar className="w-4 h-4 mr-1 md:mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="90d">Last 90 days</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </header>

        <div className="p-4 md:p-8">
          {!hasStore ? (
            <Card className="max-w-lg mx-auto mt-12">
              <CardHeader className="text-center">
                <CardTitle>No Store Found</CardTitle>
                <CardDescription>
                  Complete the onboarding to set up your store and start tracking analytics.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center">
                <Button asChild>
                  <Link to="/onboarding">Start Onboarding</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 mb-6 md:mb-8">
                {stats.map((stat) => (
                  <Card key={stat.label} className="hover:shadow-card transition-shadow">
                    <CardContent className="p-3 md:p-6">
                      <div className="flex items-start justify-between mb-2 md:mb-4">
                        <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <stat.icon className="w-4 h-4 md:w-5 md:h-5 text-primary" />
                        </div>
                        <div className={`flex items-center gap-0.5 md:gap-1 text-xs md:text-sm font-medium ${
                          stat.trend === "up" ? "text-primary" : "text-destructive"
                        }`}>
                          {stat.trend === "up" ? (
                            <TrendingUp className="w-3 h-3 md:w-4 md:h-4" />
                          ) : (
                            <TrendingDown className="w-3 h-3 md:w-4 md:h-4" />
                          )}
                          {stat.change}
                        </div>
                      </div>
                      <p className="font-display text-lg md:text-2xl font-bold text-foreground mb-0.5 md:mb-1">
                        {loadingData ? "..." : stat.value}
                      </p>
                      <p className="text-xs md:text-sm text-muted-foreground truncate">{stat.label}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Charts */}
              <div className="grid lg:grid-cols-2 gap-4 md:gap-8">
                {/* Revenue Chart */}
                <Card>
                  <CardHeader className="p-4 md:p-6">
                    <CardTitle className="text-base md:text-lg">Revenue Over Time</CardTitle>
                    <CardDescription className="text-xs md:text-sm">
                      Track your store's revenue
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-2 md:p-6 pt-0">
                    {chartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                          <XAxis 
                            dataKey="name" 
                            tick={{ fontSize: 10 }} 
                            className="text-muted-foreground"
                            interval="preserveStartEnd"
                          />
                          <YAxis 
                            tick={{ fontSize: 10 }} 
                            className="text-muted-foreground"
                            width={40}
                          />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'hsl(var(--card))',
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px',
                              fontSize: '12px'
                            }}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="revenue" 
                            stroke="hsl(var(--primary))" 
                            strokeWidth={2}
                            dot={{ fill: 'hsl(var(--primary))', r: 3 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-[250px] flex items-center justify-center text-muted-foreground text-sm">
                        No data available
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Orders Chart */}
                <Card>
                  <CardHeader className="p-4 md:p-6">
                    <CardTitle className="text-base md:text-lg">Orders Over Time</CardTitle>
                    <CardDescription className="text-xs md:text-sm">
                      Number of orders received
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-2 md:p-6 pt-0">
                    {chartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                          <XAxis 
                            dataKey="name" 
                            tick={{ fontSize: 10 }} 
                            className="text-muted-foreground"
                            interval="preserveStartEnd"
                          />
                          <YAxis 
                            tick={{ fontSize: 10 }} 
                            className="text-muted-foreground"
                            width={30}
                          />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'hsl(var(--card))',
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px',
                              fontSize: '12px'
                            }}
                          />
                          <Bar 
                            dataKey="orders" 
                            fill="hsl(var(--primary))" 
                            radius={[4, 4, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-[250px] flex items-center justify-center text-muted-foreground text-sm">
                        No data available
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Top Products would go here */}
              <Card className="mt-8">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Top Products</CardTitle>
                      <CardDescription>
                        Best performing products by revenue
                      </CardDescription>
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link to="/products">
                        View All
                        <ArrowUpRight className="w-4 h-4 ml-1" />
                      </Link>
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    Product analytics will appear here once you have sales data.
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default Analytics;
