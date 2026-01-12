import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface Wallet {
  id: string;
  gll_balance: number;
  total_earned: number;
}

interface RewardAction {
  id: string;
  action_type: string;
  points_earned: number;
  action_reference_id: string | null;
  metadata: Record<string, any>;
  blockchain_synced: boolean;
  created_at: string;
}

interface RewardStats {
  totalEarned: number;
  salesRewards: number;
  productRewards: number;
  storeRewards: number;
  onboardingRewards: number;
  referralRewards: number;
  otherRewards: number;
}

// Reward configuration - easily extendable for future rewards
export const REWARD_CONFIG = {
  onboarding: { points: 100, label: 'Complete Onboarding', description: 'Finish setting up your store' },
  store_live: { points: 50, label: 'Store Goes Live', description: 'Publish your storefront' },
  first_sale: { points: 25, label: 'First Sale', description: 'Celebrate your first customer' },
  sale: { points: 10, label: 'Each Sale', description: 'Earn for every order' },
  product_added: { points: 5, label: 'Add Product', description: 'List new products' },
  referral: { points: 50, label: 'Refer a Friend', description: 'Invite others to join' },
  // Future rewards - can be extended
  // weekly_active: { points: 15, label: 'Weekly Active', description: 'Stay active on platform' },
  // milestone_10_sales: { points: 100, label: '10 Sales Milestone', description: 'Reach 10 sales' },
};

export function useWallet() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [rewardActions, setRewardActions] = useState<RewardAction[]>([]);
  const [rewardStats, setRewardStats] = useState<RewardStats>({
    totalEarned: 0,
    salesRewards: 0,
    productRewards: 0,
    storeRewards: 0,
    onboardingRewards: 0,
    referralRewards: 0,
    otherRewards: 0,
  });
  const [loading, setLoading] = useState(true);
  const [completedActions, setCompletedActions] = useState<Set<string>>(new Set());

  const fetchWallet = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    // Fetch wallet
    const { data: walletData, error } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') {
      console.error('Wallet fetch error:', error);
    }

    if (walletData) {
      setWallet(walletData);
    } else {
      // Create wallet if doesn't exist
      const { data: newWallet } = await supabase
        .from('wallets')
        .insert({ user_id: user.id, gll_balance: 0, total_earned: 0 })
        .select()
        .single();
      
      if (newWallet) {
        setWallet(newWallet);
      }
    }

    // Fetch reward actions for stats
    const { data: actions } = await supabase
      .from('reward_actions')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (actions) {
      setRewardActions(actions as RewardAction[]);
      
      // Build completed actions set
      const completed = new Set(actions.map(a => a.action_type));
      setCompletedActions(completed);

      // Calculate stats by category
      const stats: RewardStats = {
        totalEarned: 0,
        salesRewards: 0,
        productRewards: 0,
        storeRewards: 0,
        onboardingRewards: 0,
        referralRewards: 0,
        otherRewards: 0,
      };

      actions.forEach(action => {
        stats.totalEarned += action.points_earned;
        
        switch (action.action_type) {
          case 'sale':
          case 'first_sale':
            stats.salesRewards += action.points_earned;
            break;
          case 'product_added':
            stats.productRewards += action.points_earned;
            break;
          case 'store_live':
            stats.storeRewards += action.points_earned;
            break;
          case 'onboarding':
            stats.onboardingRewards += action.points_earned;
            break;
          case 'referral':
            stats.referralRewards += action.points_earned;
            break;
          default:
            stats.otherRewards += action.points_earned;
        }
      });

      setRewardStats(stats);
    }

    setLoading(false);
  }, []);

  // Award points via RPC (using the secure database function)
  const awardPoints = useCallback(async (
    actionType: string,
    referenceId?: string,
    metadata?: Record<string, any>
  ): Promise<{ success: boolean; reason?: string; points_earned?: number; new_balance?: number }> => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false, reason: 'not_authenticated' };

    const points = REWARD_CONFIG[actionType as keyof typeof REWARD_CONFIG]?.points || 0;
    if (points === 0) return { success: false, reason: 'invalid_action_type' };

    const { data, error } = await supabase.rpc('award_gll_points', {
      p_user_id: user.id,
      p_action_type: actionType,
      p_points: points,
      p_reference_id: referenceId || null,
      p_metadata: metadata || {},
    });

    if (error) {
      console.error('Award points error:', error);
      return { success: false, reason: error.message };
    }

    // Refresh wallet data
    await fetchWallet();
    
    // Parse the JSON response from the RPC
    const result = data as { success: boolean; reason?: string; points_earned?: number; new_balance?: number } | null;
    return result || { success: false, reason: 'unknown_error' };
  }, [fetchWallet]);

  // Legacy function for backward compatibility
  const awardOnboardingBonus = useCallback(async () => {
    const result = await awardPoints('onboarding');
    return result.success;
  }, [awardPoints]);

  // Check if an action type has been completed
  const hasCompletedAction = useCallback((actionType: string) => {
    return completedActions.has(actionType);
  }, [completedActions]);

  // Get count of specific action type
  const getActionCount = useCallback((actionType: string) => {
    return rewardActions.filter(a => a.action_type === actionType).length;
  }, [rewardActions]);

  useEffect(() => {
    fetchWallet();
  }, [fetchWallet]);

  return { 
    wallet, 
    loading, 
    rewardActions,
    rewardStats,
    completedActions,
    awardPoints,
    awardOnboardingBonus, 
    hasCompletedAction,
    getActionCount,
    refetch: fetchWallet,
    REWARD_CONFIG,
  };
}
