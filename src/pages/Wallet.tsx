import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { 
  Wallet as WalletIcon, 
  Gift, 
  TrendingUp, 
  Sparkles,
  Trophy,
  ArrowUpRight,
  ArrowDownLeft,
  Package,
  Store,
  Users,
  ShoppingCart,
  CheckCircle2,
  Circle,
  Zap,
  Target,
  Award,
  ChevronRight,
  Banknote
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";
import { useStoreData } from "@/hooks/useStoreData";
import { useWallet, REWARD_CONFIG } from "@/hooks/useWallet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { LanguageSelector } from "@/components/LanguageSelector";
import { EarningsSection } from "@/components/wallet/EarningsSection";
import { formatDistanceToNow } from "date-fns";

interface Transaction {
  id: string;
  amount: number;
  transaction_type: string;
  description: string;
  created_at: string;
}

import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { PullToRefreshIndicator } from "@/components/ui/pull-to-refresh";

const Wallet = () => {
  const { store, loading, onboardingPercentage } = useStoreData();
  const { t } = useLanguage();
  const { 
    wallet, 
    loading: walletLoading, 
    rewardStats, 
    hasCompletedAction,
    getActionCount,
    refetch 
  } = useWallet();
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    const fetchTransactions = async () => {
      if (!wallet?.id) return;
      
      const { data: txData } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('wallet_id', wallet.id)
        .order('created_at', { ascending: false })
        .limit(10);
      
      if (txData) {
        setTransactions(txData);
      }
    };

    fetchTransactions();
  }, [wallet?.id]);

  // Calculate earning potential
  const earnedFromSales = rewardStats.salesRewards;
  const earnedFromProducts = rewardStats.productRewards;
  const earnedFromStore = rewardStats.storeRewards;
  const salesCount = getActionCount('sale');
  const productsAdded = getActionCount('product_added');

  // Earning opportunities based on what's not yet done
  const opportunities = [
    {
      id: 'onboarding',
      icon: Sparkles,
      label: 'Complete Onboarding',
      description: 'Finish setting up your store',
      points: 100,
      completed: hasCompletedAction('onboarding'),
      action: '/onboarding',
      actionLabel: 'Complete Setup',
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
    },
    {
      id: 'store_live',
      icon: Store,
      label: 'Publish Your Store',
      description: 'Make your storefront live for customers',
      points: 50,
      completed: hasCompletedAction('store_live'),
      action: '/dashboard',
      actionLabel: 'Go to Dashboard',
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      id: 'first_sale',
      icon: Trophy,
      label: 'Get Your First Sale',
      description: 'Celebrate your first customer order',
      points: 25,
      completed: hasCompletedAction('first_sale'),
      action: store?.slug ? `/${store.slug}` : '/dashboard',
      actionLabel: 'View Store',
      color: 'text-amber-500',
      bgColor: 'bg-amber-500/10',
    },
    {
      id: 'product_added',
      icon: Package,
      label: 'Add Products',
      description: `Earn 5 GLL per product (${productsAdded} added)`,
      points: 5,
      completed: false, // Can always add more
      repeatable: true,
      earnedSoFar: earnedFromProducts,
      action: '/dashboard/products/add',
      actionLabel: 'Add Product',
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
    {
      id: 'sale',
      icon: ShoppingCart,
      label: 'Make Sales',
      description: `Earn 10 GLL per sale (${salesCount} sales)`,
      points: 10,
      completed: false, // Can always make more
      repeatable: true,
      earnedSoFar: earnedFromSales,
      action: '/orders',
      actionLabel: 'View Orders',
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10',
    },
    {
      id: 'referral',
      icon: Users,
      label: 'Refer Friends',
      description: 'Invite others to join GrowGlobal',
      points: 50,
      completed: false,
      repeatable: true,
      comingSoon: true,
      color: 'text-pink-500',
      bgColor: 'bg-pink-500/10',
    },
  ];

  // Calculate progress towards milestones
  const milestones = [
    { target: 100, label: 'Starter', icon: '🌱' },
    { target: 500, label: 'Growing', icon: '🌿' },
    { target: 1000, label: 'Thriving', icon: '🌳' },
    { target: 5000, label: 'Champion', icon: '🏆' },
  ];
  
  const currentMilestone = milestones.findIndex(m => (wallet?.total_earned || 0) < m.target);
  const nextMilestone = milestones[currentMilestone] || milestones[milestones.length - 1];
  const prevMilestone = currentMilestone > 0 ? milestones[currentMilestone - 1] : { target: 0 };
  const progressToNext = Math.min(100, ((wallet?.total_earned || 0) - prevMilestone.target) / (nextMilestone.target - prevMilestone.target) * 100);

  if (loading || walletLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  const { isRefreshing, pullProgress, containerRef, pullIndicatorStyle } = usePullToRefresh({
    onRefresh: refetch,
    disabled: loading || walletLoading,
  });

  return (
    <div className="min-h-screen bg-background flex">
      <DashboardSidebar 
        onboardingCompleted={store?.onboarding_completed ?? false}
        onboardingPercentage={onboardingPercentage}
        storeName={store?.name}
        storeSlug={store?.slug}
        store={store}
      />

      <main className="flex-1 overflow-auto relative" ref={containerRef as React.RefObject<HTMLElement>}>
        <PullToRefreshIndicator 
          isRefreshing={isRefreshing} 
          pullProgress={pullProgress} 
          style={pullIndicatorStyle} 
        />
        
        {/* Header */}
        <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-lg border-b border-border px-4 md:px-8 py-3 md:py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-xl md:text-2xl font-bold text-foreground">{t('wallet')}</h1>
              <p className="text-xs md:text-sm text-muted-foreground">Manage your rewards and earnings</p>
            </div>
            <LanguageSelector variant="outline" />
          </div>
        </header>

        <div className="p-4 md:p-8 space-y-6">
          <Tabs defaultValue="rewards" className="w-full">
            <TabsList className="grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="rewards" className="gap-2">
                <Gift className="w-4 h-4" />
                GLL Rewards
              </TabsTrigger>
              <TabsTrigger value="earnings" className="gap-2">
                <Banknote className="w-4 h-4" />
                Earnings
              </TabsTrigger>
            </TabsList>

            <TabsContent value="rewards" className="mt-6 space-y-6">
              {/* Main Balance & Stats */}
              <div className="grid md:grid-cols-3 gap-4">
                {/* Balance Card */}
                <Card className="md:col-span-2 bg-gradient-to-br from-primary/10 via-accent/10 to-primary/5 border-primary/20">
                  <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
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
                    <div className="flex items-center gap-4 mt-4 text-sm">
                      <div className="flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-green-500" />
                        <span className="text-muted-foreground">Total earned:</span>
                        <span className="font-semibold">{wallet?.total_earned || 0} GLL</span>
                      </div>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Gift className="w-4 h-4" />
                    Redeem
                  </Button>
                </div>

                {/* Milestone Progress */}
                <div className="mt-6 pt-4 border-t border-border/50">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Progress to {nextMilestone.icon} {nextMilestone.label}</span>
                    <span className="font-medium">{wallet?.total_earned || 0} / {nextMilestone.target} GLL</span>
                  </div>
                  <Progress value={progressToNext} className="h-2" />
                  <div className="flex justify-between mt-2">
                    {milestones.map((m, i) => (
                      <div 
                        key={m.target} 
                        className={`text-center ${(wallet?.total_earned || 0) >= m.target ? 'text-primary' : 'text-muted-foreground/50'}`}
                      >
                        <span className="text-lg">{m.icon}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Earnings Breakdown */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" />
                  Earnings Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-sm">Sales</span>
                  </div>
                  <span className="font-medium text-sm">{rewardStats.salesRewards} GLL</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="text-sm">Products</span>
                  </div>
                  <span className="font-medium text-sm">{rewardStats.productRewards} GLL</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                    <span className="text-sm">Store</span>
                  </div>
                  <span className="font-medium text-sm">{rewardStats.storeRewards} GLL</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-purple-500" />
                    <span className="text-sm">Onboarding</span>
                  </div>
                  <span className="font-medium text-sm">{rewardStats.onboardingRewards} GLL</span>
                </div>
                {rewardStats.referralRewards > 0 && (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-pink-500" />
                      <span className="text-sm">Referrals</span>
                    </div>
                    <span className="font-medium text-sm">{rewardStats.referralRewards} GLL</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Ways to Earn */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-500" />
                Ways to Earn GLL
              </h3>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {opportunities.map((opp) => {
                const Icon = opp.icon;
                const isCompleted = opp.completed && !opp.repeatable;
                
                return (
                  <Card 
                    key={opp.id} 
                    className={`relative overflow-hidden transition-all ${
                      isCompleted 
                        ? 'bg-secondary/30 border-green-500/20' 
                        : opp.comingSoon 
                          ? 'opacity-60' 
                          : 'hover:shadow-card hover:border-primary/30'
                    }`}
                  >
                    {isCompleted && (
                      <div className="absolute top-3 right-3">
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                      </div>
                    )}
                    {opp.comingSoon && (
                      <div className="absolute top-3 right-3">
                        <span className="text-xs bg-muted px-2 py-0.5 rounded-full">Coming Soon</span>
                      </div>
                    )}
                    <CardContent className="p-5">
                      <div className="flex items-start gap-3 mb-3">
                        <div className={`w-10 h-10 rounded-lg ${opp.bgColor} flex items-center justify-center`}>
                          <Icon className={`w-5 h-5 ${opp.color}`} />
                        </div>
                        <div className="flex-1">
                          <span className="font-medium text-foreground">{opp.label}</span>
                          <p className="text-sm text-muted-foreground">{opp.description}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-3">
                        <div>
                          <span className={`text-lg font-bold ${opp.color}`}>
                            +{opp.points} GLL
                            {opp.repeatable && <span className="text-xs font-normal text-muted-foreground ml-1">each</span>}
                          </span>
                          {opp.earnedSoFar !== undefined && opp.earnedSoFar > 0 && (
                            <p className="text-xs text-muted-foreground mt-0.5">
                              Earned so far: {opp.earnedSoFar} GLL
                            </p>
                          )}
                        </div>
                        {!isCompleted && !opp.comingSoon && opp.action && (
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            asChild
                            className="gap-1"
                          >
                            <Link to={opp.action}>
                              {opp.actionLabel}
                              <ChevronRight className="w-4 h-4" />
                            </Link>
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Blockchain Ready Notice */}
          <Card className="bg-gradient-to-r from-amber-500/5 via-orange-500/5 to-amber-500/5 border-amber-500/20">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center shrink-0">
                <Award className="w-5 h-5 text-amber-500" />
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-foreground">Blockchain-Ready Rewards</h4>
                <p className="text-sm text-muted-foreground">
                  Your GLL tokens are tracked and ready for future blockchain integration. 
                  Earn now, convert later!
                </p>
              </div>
            </CardContent>
          </Card>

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
                  <p className="text-xs mt-1">Start earning by completing activities above!</p>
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
            </TabsContent>

            <TabsContent value="earnings" className="mt-6">
              <EarningsSection 
                storeId={store?.id} 
                usePlatformPayments={store?.use_platform_payments ?? false} 
              />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
};

export default Wallet;
