import { useState, useEffect } from "react";
import { format, startOfDay, endOfDay, subDays } from "date-fns";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Package,
  Calendar,
  Download,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { useStoreData } from "@/hooks/useStoreData";
import { useToast } from "@/hooks/use-toast";

interface OrderItem {
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  procurement_price?: number;
}

interface Order {
  id: string;
  created_at: string;
  items: unknown;
  total: number;
  status: string;
  customer_name: string;
}

interface LedgerEntry {
  date: string;
  orderId: string;
  customerName: string;
  productName: string;
  quantity: number;
  sellingPrice: number;
  procurementPrice: number;
  revenue: number;
  cost: number;
  profit: number;
}

interface DailySummary {
  date: string;
  totalOrders: number;
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  profitMargin: number;
}

const Ledger = () => {
  const { toast } = useToast();
  const { store, loading: storeLoading, onboardingPercentage } = useStoreData();
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Map<string, number>>(new Map());
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState("7");
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([]);
  const [dailySummaries, setDailySummaries] = useState<DailySummary[]>([]);

  useEffect(() => {
    if (store?.id) {
      fetchData();
    }
  }, [store?.id, dateRange]);

  const fetchData = async () => {
    if (!store?.id) return;

    setLoading(true);
    try {
      const days = parseInt(dateRange);
      const startDate = startOfDay(subDays(new Date(), days - 1)).toISOString();
      const endDate = endOfDay(new Date()).toISOString();

      // Fetch fulfilled orders within date range
      const { data: ordersData, error: ordersError } = await supabase
        .from("orders")
        .select("*")
        .eq("store_id", store.id)
        .in("status", ["delivered", "shipped", "confirmed", "processing"])
        .gte("created_at", startDate)
        .lte("created_at", endDate)
        .order("created_at", { ascending: false });

      if (ordersError) throw ordersError;

      // Fetch products for procurement prices
      const { data: productsData, error: productsError } = await supabase
        .from("products")
        .select("id, procurement_price")
        .eq("store_id", store.id);

      if (productsError) throw productsError;

      const productPriceMap = new Map<string, number>();
      productsData?.forEach((p) => {
        productPriceMap.set(p.id, p.procurement_price || 0);
      });

      setProducts(productPriceMap);
      setOrders(ordersData || []);

      // Process ledger entries
      processLedgerData(ordersData || [], productPriceMap);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error loading ledger data",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const processLedgerData = (
    ordersData: Order[],
    productPriceMap: Map<string, number>
  ) => {
    const entries: LedgerEntry[] = [];
    const dailyMap = new Map<string, DailySummary>();

    ordersData.forEach((order) => {
      const orderDate = format(new Date(order.created_at), "yyyy-MM-dd");
      const items = (order.items as OrderItem[]) || [];

      items.forEach((item) => {
        const procurementPrice = productPriceMap.get(item.product_id) || 0;
        const revenue = item.price * item.quantity;
        const cost = procurementPrice * item.quantity;
        const profit = revenue - cost;

        entries.push({
          date: orderDate,
          orderId: order.id.slice(0, 8),
          customerName: order.customer_name,
          productName: item.name,
          quantity: item.quantity,
          sellingPrice: item.price,
          procurementPrice,
          revenue,
          cost,
          profit,
        });

        // Aggregate daily summary
        if (!dailyMap.has(orderDate)) {
          dailyMap.set(orderDate, {
            date: orderDate,
            totalOrders: 0,
            totalRevenue: 0,
            totalCost: 0,
            totalProfit: 0,
            profitMargin: 0,
          });
        }

        const daily = dailyMap.get(orderDate)!;
        daily.totalRevenue += revenue;
        daily.totalCost += cost;
        daily.totalProfit += profit;
      });

      // Count unique orders per day
      const daily = dailyMap.get(orderDate);
      if (daily) {
        daily.totalOrders += 1;
      }
    });

    // Calculate profit margins
    dailyMap.forEach((summary) => {
      summary.profitMargin =
        summary.totalRevenue > 0
          ? (summary.totalProfit / summary.totalRevenue) * 100
          : 0;
    });

    setLedgerEntries(entries);
    setDailySummaries(
      Array.from(dailyMap.values()).sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      )
    );
  };

  const totalRevenue = dailySummaries.reduce((sum, d) => sum + d.totalRevenue, 0);
  const totalCost = dailySummaries.reduce((sum, d) => sum + d.totalCost, 0);
  const totalProfit = dailySummaries.reduce((sum, d) => sum + d.totalProfit, 0);
  const avgProfitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;
  const totalOrders = dailySummaries.reduce((sum, d) => sum + d.totalOrders, 0);

  const exportToCSV = () => {
    const headers = [
      "Date",
      "Order ID",
      "Customer",
      "Product",
      "Qty",
      "Selling Price",
      "Cost Price",
      "Revenue",
      "Cost",
      "Profit",
    ];

    const rows = ledgerEntries.map((e) => [
      e.date,
      e.orderId,
      e.customerName,
      e.productName,
      e.quantity,
      e.sellingPrice.toFixed(2),
      e.procurementPrice.toFixed(2),
      e.revenue.toFixed(2),
      e.cost.toFixed(2),
      e.profit.toFixed(2),
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = `ledger-${format(new Date(), "yyyy-MM-dd")}.csv`;
    link.click();

    toast({
      title: "Export successful",
      description: "Ledger report has been downloaded.",
    });
  };

  return (
    <div className="min-h-screen bg-background flex">
      <DashboardSidebar
        onboardingCompleted={store?.onboarding_completed ?? false}
        onboardingPercentage={onboardingPercentage}
        storeName={store?.name}
        storeSlug={store?.slug}
      />

      <main className="flex-1 overflow-auto">
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold text-foreground">
                Daily Ledger
              </h1>
              <p className="text-sm text-muted-foreground">
                Profit & loss report based on fulfilled orders
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-[140px]">
                  <Calendar className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Today</SelectItem>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="90">Last 90 days</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={exportToCSV}>
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>
        </header>

        <div className="p-8">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Revenue</p>
                    <p className="text-2xl font-bold text-foreground">
                      ${totalRevenue.toFixed(2)}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Cost</p>
                    <p className="text-2xl font-bold text-foreground">
                      ${totalCost.toFixed(2)}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center">
                    <ArrowDownRight className="w-5 h-5 text-orange-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Profit</p>
                    <p
                      className={`text-2xl font-bold ${
                        totalProfit >= 0 ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      ${totalProfit.toFixed(2)}
                    </p>
                  </div>
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      totalProfit >= 0 ? "bg-green-500/10" : "bg-red-500/10"
                    }`}
                  >
                    {totalProfit >= 0 ? (
                      <TrendingUp className="w-5 h-5 text-green-600" />
                    ) : (
                      <TrendingDown className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Profit Margin</p>
                    <p
                      className={`text-2xl font-bold ${
                        avgProfitMargin >= 0 ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {avgProfitMargin.toFixed(1)}%
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                    <ArrowUpRight className="w-5 h-5 text-blue-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Orders</p>
                    <p className="text-2xl font-bold text-foreground">{totalOrders}</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center">
                    <Package className="w-5 h-5 text-purple-500" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Daily Summary Table */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Daily Summary</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="py-8 text-center text-muted-foreground">
                  Loading...
                </div>
              ) : dailySummaries.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground">
                  No fulfilled orders in this period
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Orders</TableHead>
                      <TableHead className="text-right">Revenue</TableHead>
                      <TableHead className="text-right">Cost</TableHead>
                      <TableHead className="text-right">Profit</TableHead>
                      <TableHead className="text-right">Margin</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dailySummaries.map((summary) => (
                      <TableRow key={summary.date}>
                        <TableCell className="font-medium">
                          {format(new Date(summary.date), "MMM dd, yyyy")}
                        </TableCell>
                        <TableCell className="text-right">
                          {summary.totalOrders}
                        </TableCell>
                        <TableCell className="text-right">
                          ${summary.totalRevenue.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right">
                          ${summary.totalCost.toFixed(2)}
                        </TableCell>
                        <TableCell
                          className={`text-right font-medium ${
                            summary.totalProfit >= 0
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          ${summary.totalProfit.toFixed(2)}
                        </TableCell>
                        <TableCell
                          className={`text-right ${
                            summary.profitMargin >= 0
                              ? "text-green-600"
                              : "text-red-600"
                          }`}
                        >
                          {summary.profitMargin.toFixed(1)}%
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* Detailed Ledger Entries */}
          <Card>
            <CardHeader>
              <CardTitle>Detailed Ledger</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="py-8 text-center text-muted-foreground">
                  Loading...
                </div>
              ) : ledgerEntries.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground">
                  No entries to display
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Order ID</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Product</TableHead>
                        <TableHead className="text-right">Qty</TableHead>
                        <TableHead className="text-right">Selling $</TableHead>
                        <TableHead className="text-right">Cost $</TableHead>
                        <TableHead className="text-right">Revenue</TableHead>
                        <TableHead className="text-right">Cost</TableHead>
                        <TableHead className="text-right">Profit</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {ledgerEntries.map((entry, idx) => (
                        <TableRow key={`${entry.orderId}-${idx}`}>
                          <TableCell>
                            {format(new Date(entry.date), "MMM dd")}
                          </TableCell>
                          <TableCell className="font-mono text-xs">
                            {entry.orderId}
                          </TableCell>
                          <TableCell>{entry.customerName}</TableCell>
                          <TableCell>{entry.productName}</TableCell>
                          <TableCell className="text-right">
                            {entry.quantity}
                          </TableCell>
                          <TableCell className="text-right">
                            ${entry.sellingPrice.toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right">
                            ${entry.procurementPrice.toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right">
                            ${entry.revenue.toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right">
                            ${entry.cost.toFixed(2)}
                          </TableCell>
                          <TableCell
                            className={`text-right font-medium ${
                              entry.profit >= 0
                                ? "text-green-600"
                                : "text-red-600"
                            }`}
                          >
                            ${entry.profit.toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Ledger;
