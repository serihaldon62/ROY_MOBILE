import { useQuery } from '@tanstack/react-query';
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
  refetch: () => void;
}

// Demo/superadmin email - unlimited products
const SUPERADMIN_EMAIL = 'demo@growglobal.io';

export function useSubscription(): UseSubscriptionReturn {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['subscription-data'],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      // Parallel fetch for subscription, store, and product count
      const [subResult, storeResult] = await Promise.all([
        supabase.from('subscriptions').select('*').eq('user_id', user.id).maybeSingle(),
        supabase.from('stores').select('id').eq('user_id', user.id).maybeSingle(),
      ]);

      let productCount = 0;
      if (storeResult.data) {
        const { count } = await supabase
          .from('products')
          .select('*', { count: 'exact', head: true })
          .eq('store_id', storeResult.data.id);
        productCount = count || 0;
      }

      return {
        subscription: subResult.data,
        productCount,
        isSuperAdmin: user.email === SUPERADMIN_EMAIL,
        productLimit: subResult.data?.product_limit || 2,
      };
    },
    staleTime: 60000, // 1 minute cache
  });

  const subscription = data?.subscription || null;
  const productCount = data?.productCount || 0;
  const isSuperAdmin = data?.isSuperAdmin || false;
  const productLimit = data?.productLimit || 2;

  const canAddProduct = isSuperAdmin || 
    (subscription?.plan === 'growth' || subscription?.plan === 'enterprise') ||
    productCount < productLimit;

  return {
    subscription,
    loading: isLoading,
    productCount,
    canAddProduct,
    isSuperAdmin,
    refetch,
  };
}
