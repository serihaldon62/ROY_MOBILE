import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface Subscription {
  id: string;
  plan: string;
  product_limit: number;
  status: string;
  stripe_subscription_id: string | null;
}

interface UseSubscriptionReturn {
  subscription: Subscription | null;
  loading: boolean;
  productCount: number;
  canAddProduct: boolean;
  isSuperAdmin: boolean;
  refetch: () => Promise<void>;
}

// Demo/superadmin email - unlimited products
const SUPERADMIN_EMAIL = 'demo@growglobal.io';

export function useSubscription(): UseSubscriptionReturn {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [productCount, setProductCount] = useState(0);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  const fetchSubscriptionAndProducts = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      // Check if superadmin
      const superAdmin = user.email === SUPERADMIN_EMAIL;
      setIsSuperAdmin(superAdmin);

      // Fetch subscription
      const { data: subData } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      setSubscription(subData);

      // Fetch product count
      const { data: storeData } = await supabase
        .from('stores')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (storeData) {
        const { count } = await supabase
          .from('products')
          .select('*', { count: 'exact', head: true })
          .eq('store_id', storeData.id);

        setProductCount(count || 0);
      }
    } catch (error) {
      console.error('Error fetching subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptionAndProducts();
  }, []);

  const canAddProduct = isSuperAdmin || 
    (subscription?.plan === 'growth' || subscription?.plan === 'enterprise') ||
    productCount < (subscription?.product_limit || 2);

  return {
    subscription,
    loading,
    productCount,
    canAddProduct,
    isSuperAdmin,
    refetch: fetchSubscriptionAndProducts,
  };
}
