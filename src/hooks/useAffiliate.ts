import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Affiliate {
  id: string;
  user_id: string;
  referral_code: string;
  commission_rate: number;
  status: "pending" | "approved" | "rejected" | "suspended";
  total_earnings: number;
  total_clicks: number;
  total_orders: number;
  payout_threshold: number;
  bank_details: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

interface AffiliateLink {
  id: string;
  affiliate_id: string;
  product_id: string;
  link_code: string;
  clicks: number;
  conversions: number;
  created_at: string;
  product?: {
    id: string;
    name: string;
    price: number;
    images: string[];
    store_id: string;
  };
}

interface Commission {
  id: string;
  affiliate_id: string;
  order_id: string;
  affiliate_link_id: string | null;
  order_total: number;
  commission_rate: number;
  commission_amount: number;
  status: string;
  paid_at: string | null;
  created_at: string;
}

export function useAffiliate() {
  const [affiliate, setAffiliate] = useState<Affiliate | null>(null);
  const [links, setLinks] = useState<AffiliateLink[]>([]);
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch affiliate profile
  const fetchAffiliate = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from("affiliates")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      console.error("Error fetching affiliate:", error);
      return null;
    }

    setAffiliate(data as Affiliate | null);
    return data;
  }, []);

  // Register as affiliate
  const registerAsAffiliate = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error("Please sign in to register as an affiliate");
      return null;
    }

    // Generate unique referral code
    const referralCode = `GG${user.id.substring(0, 8).toUpperCase()}`;

    const { data, error } = await supabase
      .from("affiliates")
      .insert({
        user_id: user.id,
        referral_code: referralCode,
        status: "approved", // Auto-approve for demo
        commission_rate: 10,
      })
      .select()
      .single();

    if (error) {
      console.error("Error registering affiliate:", error);
      toast.error("Failed to register as affiliate");
      return null;
    }

    setAffiliate(data as Affiliate);
    toast.success("Welcome to the GrowGlobal Affiliate Program!");
    return data;
  }, []);

  // Generate affiliate link for a product
  const generateLink = useCallback(async (productId: string) => {
    if (!affiliate) {
      toast.error("You must be a registered affiliate");
      return null;
    }

    const linkCode = `${affiliate.referral_code}_${productId.substring(0, 8)}`;

    const { data, error } = await supabase
      .from("affiliate_links")
      .upsert({
        affiliate_id: affiliate.id,
        product_id: productId,
        link_code: linkCode,
      }, { onConflict: "affiliate_id,product_id" })
      .select()
      .single();

    if (error) {
      console.error("Error generating link:", error);
      toast.error("Failed to generate affiliate link");
      return null;
    }

    toast.success("Affiliate link generated!");
    await fetchLinks();
    return data;
  }, [affiliate]);

  // Fetch affiliate links
  const fetchLinks = useCallback(async () => {
    if (!affiliate) return;

    const { data, error } = await supabase
      .from("affiliate_links")
      .select(`
        *,
        product:products(id, name, price, images, store_id)
      `)
      .eq("affiliate_id", affiliate.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching links:", error);
      return;
    }

    setLinks(data as AffiliateLink[]);
  }, [affiliate]);

  // Fetch commissions
  const fetchCommissions = useCallback(async () => {
    if (!affiliate) return;

    const { data, error } = await supabase
      .from("affiliate_commissions")
      .select("*")
      .eq("affiliate_id", affiliate.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching commissions:", error);
      return;
    }

    setCommissions(data as Commission[]);
  }, [affiliate]);

  // Track click on affiliate link
  const trackClick = useCallback(async (linkCode: string) => {
    const { data: linkData } = await supabase
      .from("affiliate_links")
      .select("id, clicks")
      .eq("link_code", linkCode)
      .single();

    if (!linkData) return;

    // Insert click record
    await supabase
      .from("affiliate_clicks")
      .insert({
        affiliate_link_id: linkData.id,
        ip_address: null,
        user_agent: navigator.userAgent,
        referrer: document.referrer,
      });

    // Increment click count
    await supabase
      .from("affiliate_links")
      .update({ clicks: (linkData.clicks || 0) + 1 })
      .eq("id", linkData.id);
  }, []);

  // Initial fetch
  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      await fetchAffiliate();
      setIsLoading(false);
    };
    init();
  }, [fetchAffiliate]);

  // Fetch links and commissions when affiliate is loaded
  useEffect(() => {
    if (affiliate) {
      fetchLinks();
      fetchCommissions();
    }
  }, [affiliate, fetchLinks, fetchCommissions]);

  return {
    affiliate,
    links,
    commissions,
    isLoading,
    registerAsAffiliate,
    generateLink,
    trackClick,
    fetchAffiliate,
    fetchLinks,
    fetchCommissions,
  };
}
