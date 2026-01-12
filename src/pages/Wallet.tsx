import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { 
  Wallet as WalletIcon, 
  Gift, 
  TrendingUp, 
  ChevronRight,
  Sparkles,
  Trophy,
  ArrowUpRight,
  ArrowDownLeft
} from "lucide-react";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { useStoreData } from "@/hooks/useStoreData";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { LanguageSelector } from "@/components/LanguageSelector";
import { formatDistanceToNow } from "date-fns";

interface WalletData {
  id: string;
  gll_balance: number;
  total_earned: number;
}

interface Transaction {
  id: string;
  amount: number;
  transaction_type: string;
  description: string;
  created_at: string;
}

const Wallet = () => {
  const { store, loading, onboardingPercentage } = useStoreData();
  const { t } = useLanguage();
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [walletLoading, setWalletLoading] = useState(true);

  useEffect(() => {
    const fetchWallet = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setWalletLoading(false);
        return;
      }

      // Try to get existing wallet
      const { data: walletData, error: walletError } = await supabase
        .from('wallets')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (walletError && walletError.code !== 'PGRST116') {
        console.error('Wallet fetch error:', walletError);
      }

      if (walletData) {
        setWallet(walletData);
        
        // Fetch transactions
        const { data: txData } = await supabase
          .from('wallet_transactions')
          .select('*')
          .eq('wallet_id', walletData.id)
          .order('created_at', { ascending: false })
          .limit(10);
        
        if (txData) {
          setTransactions(txData);
        }
      } else {
        // Create wallet if it doesn't exist
        const { data: newWallet, error: createError } = await supabase
          .from('wallets')
          .insert({ user_id: user.id, gll_balance: 0, total_earned: 0 })
          .select()
          .single();

        if (createError) {
          console.error('Wallet creation error:', createError);
        } else {
          setWallet(newWallet);
        }
      }

      setWalletLoading(false);
    };

    fetchWallet();
  }, []);

  if (loading || walletLoading) {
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
        store={store}
      />

      <main className="flex-1 overflow-auto">
        {/* Header */}
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border px-4 md:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-xl md:text-2xl font-bold text-foreground">{t('wallet')}</h1>
              <p className="text-sm text-muted-foreground">{t('walletSubtitle')}</p>
            </div>
            <LanguageSelector variant="outline" showLabel />
          </div>
        </header>

        <div className="p-4 md:p-8">
          {/* Balance Card */}
          <Card className="mb-8 bg-gradient-to-br from-primary/10 via-accent/10 to-primary/5 border-primary/20">
            <CardContent className="p-6 md:p-8">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                      <WalletIcon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{t('gllBalance')}</p>
                      <h2 className="text-3xl md:text-4xl font-bold text-foreground">
                        {wallet?.gll_balance || 0} <span className="text-lg text-primary">GLL</span>
                      </h2>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {t('totalEarned')}: {wallet?.total_earned || 0} GLL
                  </p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3">
                  <Button variant="outline" size="sm" className="gap-2">
                    <Gift className="w-4 h-4" />
                    {t('redeemPoints')}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Onboarding Bonus Card - show if onboarding not complete */}
          {!store?.onboarding_completed && (
            <Card className="mb-8 border-2 border-accent/30 bg-accent/5">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-accent/20 to-primary/20 flex items-center justify-center">
                    <Trophy className="w-7 h-7 text-accent" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-foreground mb-1">
                      {t('completeOnboardingBonus')}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      {t('completeOnboardingBonusDesc')}
                    </p>
                    <Button variant="accent" size="sm" asChild>
                      <Link to="/onboarding">
                        <Sparkles className="w-4 h-4 mr-2" />
                        {t('completeSetup')}
                      </Link>
                    </Button>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-bold text-accent">+100</span>
                    <p className="text-sm text-muted-foreground">GLL</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Ways to Earn */}
          <h3 className="text-lg font-semibold text-foreground mb-4">{t('waysToEarn')}</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            <Card className="hover:shadow-card transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-primary" />
                  </div>
                  <span className="font-medium text-foreground">{t('completeOnboarding')}</span>
                </div>
                <p className="text-sm text-muted-foreground mb-2">{t('completeOnboardingDesc')}</p>
                <span className="text-lg font-bold text-primary">+100 GLL</span>
              </CardContent>
            </Card>

            <Card className="hover:shadow-card transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-accent" />
                  </div>
                  <span className="font-medium text-foreground">{t('makeSales')}</span>
                </div>
                <p className="text-sm text-muted-foreground mb-2">{t('makeSalesDesc')}</p>
                <span className="text-lg font-bold text-accent">+10 GLL/{t('perSale')}</span>
              </CardContent>
            </Card>

            <Card className="hover:shadow-card transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                    <Gift className="w-5 h-5 text-green-500" />
                  </div>
                  <span className="font-medium text-foreground">{t('referFriends')}</span>
                </div>
                <p className="text-sm text-muted-foreground mb-2">{t('referFriendsDesc')}</p>
                <span className="text-lg font-bold text-green-500">+50 GLL</span>
              </CardContent>
            </Card>
          </div>

          {/* Transaction History */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">{t('transactionHistory')}</CardTitle>
            </CardHeader>
            <CardContent>
              {transactions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <WalletIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p className="text-sm">{t('noTransactions')}</p>
                  <p className="text-xs mt-1">{t('noTransactionsDesc')}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {transactions.map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-secondary/30 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          tx.amount > 0 ? 'bg-green-500/10' : 'bg-red-500/10'
                        }`}>
                          {tx.amount > 0 ? (
                            <ArrowDownLeft className="w-4 h-4 text-green-500" />
                          ) : (
                            <ArrowUpRight className="w-4 h-4 text-red-500" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-foreground text-sm">{tx.description}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(tx.created_at), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                      <span className={`font-semibold ${tx.amount > 0 ? 'text-green-500' : 'text-red-500'}`}>
                        {tx.amount > 0 ? '+' : ''}{tx.amount} GLL
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Wallet;
