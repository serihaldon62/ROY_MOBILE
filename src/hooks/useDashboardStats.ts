import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  revenueChange: number;
  ordersChange: number;
  customersChange: number;
}

interface RecentOrder {
  id: string;
  customer_name: string;
  customer_email: string;
  total: number;
  status: string;
  created_at: string;
}

interface UseDashboardStatsReturn {
  stats: DashboardStats;
  recentOrders: RecentOrder[];
  loading: boolean;
  error: string | null;
}

export function useDashboardStats(storeId: string | null): UseDashboardStatsReturn {
  const [stats, setStats] = useState<DashboardStats>({
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalProducts: 0,
    revenueChange: 0,
    ordersChange: 0,
    customersChange: 0,
  });
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!storeId) {
      setLoading(false);
      return;
    }

    const fetchStats = async () => {
      try {
        setLoading(true);
        
        // Fetch orders
        const { data: orders, error: ordersError } = await supabase
          .from('orders')
          .select('*')
          .eq('store_id', storeId);
        
        if (ordersError) throw ordersError;

        // Fetch customers
        const { data: customers, error: customersError } = await supabase
          .from('customers')
          .select('id')
          .eq('store_id', storeId);
        
        if (customersError) throw customersError;

        // Fetch products
        const { data: products, error: productsError } = await supabase
          .from('products')
          .select('id')
          .eq('store_id', storeId);
        
        if (productsError) throw productsError;

        // Calculate stats
        const totalRevenue = orders?.reduce((sum, order) => sum + (order.total || 0), 0) || 0;
        const totalOrders = orders?.length || 0;
        const totalCustomers = customers?.length || 0;
        const totalProducts = products?.length || 0;

        // Get recent orders (last 5)
        const sortedOrders = (orders || [])
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
          .slice(0, 5);

        setStats({
          totalRevenue,
          totalOrders,
          totalCustomers,
          totalProducts,
          revenueChange: 0, // Would need historical data to calculate
          ordersChange: 0,
          customersChange: 0,
        });

        setRecentOrders(sortedOrders);
        setError(null);
      } catch (err: any) {
        console.error('Error fetching dashboard stats:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [storeId]);

  return { stats, recentOrders, loading, error };
}