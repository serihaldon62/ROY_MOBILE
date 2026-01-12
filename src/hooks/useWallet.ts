import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface Wallet {
  id: string;
  gll_balance: number;
  total_earned: number;
}

export function useWallet() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchWallet = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('wallets')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') {
      console.error('Wallet fetch error:', error);
    }

    if (data) {
      setWallet(data);
    }
    setLoading(false);
  };

  const awardOnboardingBonus = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    // Check if wallet exists, create if not
    let walletId = wallet?.id;
    
    if (!walletId) {
      const { data: newWallet, error: createError } = await supabase
        .from('wallets')
        .insert({ user_id: user.id, gll_balance: 0, total_earned: 0 })
        .select()
        .single();

      if (createError) {
        console.error('Wallet creation error:', createError);
        return false;
      }
      walletId = newWallet.id;
    }

    // Check if bonus already awarded
    const { data: existingTx } = await supabase
      .from('wallet_transactions')
      .select('id')
      .eq('wallet_id', walletId)
      .eq('transaction_type', 'bonus')
      .eq('description', 'Onboarding completion bonus')
      .maybeSingle();

    if (existingTx) {
      return false; // Already awarded
    }

    // Award 100 GLL bonus
    const { error: txError } = await supabase
      .from('wallet_transactions')
      .insert({
        wallet_id: walletId,
        amount: 100,
        transaction_type: 'bonus',
        description: 'Onboarding completion bonus',
      });

    if (txError) {
      console.error('Transaction error:', txError);
      return false;
    }

    // Update wallet balance
    const { error: updateError } = await supabase
      .from('wallets')
      .update({ 
        gll_balance: (wallet?.gll_balance || 0) + 100,
        total_earned: (wallet?.total_earned || 0) + 100
      })
      .eq('id', walletId);

    if (updateError) {
      console.error('Wallet update error:', updateError);
      return false;
    }

    await fetchWallet();
    return true;
  };

  useEffect(() => {
    fetchWallet();
  }, []);

  return { wallet, loading, awardOnboardingBonus, refetch: fetchWallet };
}
