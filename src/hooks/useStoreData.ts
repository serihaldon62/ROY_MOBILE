import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Store {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  ai_generated_description: string | null;
  onboarding_completed: boolean | null;
  ai_setup_completed: boolean | null;
  business_type: string | null;
  niches: string[] | null;
  catalog_method: string | null;
  payment_methods: string[] | null;
  delivery_partners: string[] | null;
  gst_registered: boolean | null;
  gst_number: string | null;
  logo_url: string | null;
  primary_color: string | null;
  social_connections_configured: boolean | null;
  is_published: boolean | null;
  custom_domain: string | null;
  domain_verified: boolean | null;
  use_platform_payments: boolean | null;
}

interface UseStoreDataReturn {
  store: Store | null;
  loading: boolean;
  onboardingPercentage: number;
  hasStore: boolean;
  refetch: () => Promise<void>;
}

export function useStoreData(): UseStoreDataReturn {
  const [store, setStore] = useState<Store | null>(null);
  const [loading, setLoading] = useState(true);

  const calculateOnboardingPercentage = (store: Store | null): number => {
    if (!store) return 0;
    if (store.onboarding_completed) return 100;

    const steps = [
      !!store.business_type,
      (store.niches?.length ?? 0) > 0,
      !!store.catalog_method,
      (store.payment_methods?.length ?? 0) > 0,
      (store.delivery_partners?.length ?? 0) > 0 || !!store.delivery_partners,
      true, // Invoice step (has defaults)
      store.gst_registered !== null,
      !!store.logo_url || !!store.primary_color,
      store.social_connections_configured ?? false,
      store.onboarding_completed ?? false,
    ];

    const completedSteps = steps.filter(Boolean).length;
    return Math.round((completedSteps / steps.length) * 100);
  };

  const fetchStore = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('stores')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error('Error fetching store:', error);
      }

      setStore(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStore();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setStore(null);
      } else if (event === 'SIGNED_IN') {
        fetchStore();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return {
    store,
    loading,
    onboardingPercentage: calculateOnboardingPercentage(store),
    hasStore: !!store,
    refetch: fetchStore,
  };
}
