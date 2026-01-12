import { Button } from "@/components/ui/button";
import { Brain, Coins, ArrowRight, Sparkles, TrendingUp, Gift, Trophy } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import featureAIHelper from "@/assets/landing/feature-ai-helper.png";
import featureWalletRewards from "@/assets/landing/feature-wallet-rewards.png";

export const FeatureSpotlight = () => {
  return (
    <section className="py-24 bg-muted/30 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            Featured
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            Powerful Tools to{" "}
            <span className="text-gradient">Grow Your Business</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Leverage AI and earn rewards while building your online empire
          </p>
        </div>

        {/* AI Business Helper Spotlight */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-20"
        >
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                <Brain className="w-4 h-4" />
                AI-Powered
              </div>
              <h3 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
                AI Business Helper
              </h3>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                Your intelligent business advisor that analyzes sales trends, suggests products, 
                provides financial advice, and helps you make data-driven decisions. Get personalized 
                insights tailored to your store's performance.
              </p>
              
              <div className="space-y-4 mb-8">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <TrendingUp className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">Sales Analysis</h4>
                    <p className="text-sm text-muted-foreground">Understand what's working and optimize your strategy</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">Product Suggestions</h4>
                    <p className="text-sm text-muted-foreground">Get AI-powered recommendations for your catalog</p>
                  </div>
                </div>
              </div>

              <Link to="/auth">
                <Button size="lg" className="group">
                  Try AI Helper
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>

            <div className="order-1 lg:order-2">
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 to-accent/20 rounded-3xl blur-2xl opacity-50" />
                <img
                  src={featureAIHelper}
                  alt="AI Business Helper Interface"
                  className="relative rounded-2xl shadow-2xl border border-border/50"
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* GLL Rewards Spotlight */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="order-1">
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-amber-500/20 to-orange-500/20 rounded-3xl blur-2xl opacity-50" />
                <img
                  src={featureWalletRewards}
                  alt="GLL Rewards Wallet"
                  className="relative rounded-2xl shadow-2xl border border-border/50"
                />
              </div>
            </div>

            <div className="order-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 text-sm font-medium mb-6">
                <Coins className="w-4 h-4" />
                Loyalty Rewards
              </div>
              <h3 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">
                GLL Token Rewards
              </h3>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                Earn GLL tokens for every business activity. From onboarding to making sales, 
                you're rewarded for growing your store. Accumulate loyalty points and unlock 
                exclusive benefits as you scale.
              </p>
              
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="p-4 rounded-xl bg-card border border-border/50">
                  <div className="flex items-center gap-2 mb-2">
                    <Gift className="w-5 h-5 text-amber-500" />
                    <span className="font-bold text-foreground">100 GLL</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Onboarding Bonus</p>
                </div>
                <div className="p-4 rounded-xl bg-card border border-border/50">
                  <div className="flex items-center gap-2 mb-2">
                    <Trophy className="w-5 h-5 text-amber-500" />
                    <span className="font-bold text-foreground">25 GLL</span>
                  </div>
                  <p className="text-sm text-muted-foreground">First Sale Bonus</p>
                </div>
                <div className="p-4 rounded-xl bg-card border border-border/50">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-5 h-5 text-amber-500" />
                    <span className="font-bold text-foreground">50 GLL</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Store Launch</p>
                </div>
                <div className="p-4 rounded-xl bg-card border border-border/50">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-5 h-5 text-amber-500" />
                    <span className="font-bold text-foreground">10 GLL</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Every Sale</p>
                </div>
              </div>

              <Link to="/auth">
                <Button size="lg" variant="outline" className="group border-amber-500/50 text-amber-600 hover:bg-amber-500/10">
                  Start Earning
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
