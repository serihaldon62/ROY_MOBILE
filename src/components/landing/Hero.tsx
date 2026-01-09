import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Globe, CreditCard } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { RotatingWords } from "./RotatingWords";

export const Hero = () => {
  const { t, formatPrice } = useLanguage();

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden gradient-hero pt-16">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse-soft" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse-soft" style={{ animationDelay: "1.5s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8 animate-fade-in">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">{t('heroLaunchBadge')}</span>
          </div>

          <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6 animate-slide-up">
            {t('heroHeadline')}{" "}
            <span className="text-gradient">{t('heroHeadlineHighlight')}</span>
            <br />
            <RotatingWords />
          </h1>

          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: "0.1s" }}>
            {t('heroSubheadline')}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-slide-up" style={{ animationDelay: "0.2s" }}>
            <Button variant="hero" size="xl" asChild>
              <Link to="/create-store">
                {t('heroCreateStore')}
                <ArrowRight className="w-5 h-5" />
              </Link>
            </Button>
            <Button variant="glass" size="xl" asChild>
              <Link to="#demo">
                {t('heroWatchDemo')}
              </Link>
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 animate-slide-up" style={{ animationDelay: "0.3s" }}>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-card shadow-card">
              <Globe className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-foreground">{t('heroGlobalPayments')}</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-card shadow-card">
              <CreditCard className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-foreground">{t('heroStripePayments')}</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-card shadow-card">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-foreground">{t('heroDragDrop')}</span>
            </div>
          </div>
        </div>

        <div className="mt-16 max-w-5xl mx-auto animate-slide-up" style={{ animationDelay: "0.4s" }}>
          <div className="relative">
            <div className="rounded-2xl overflow-hidden shadow-elevated border border-border/50 bg-card">
              <div className="flex items-center gap-2 px-4 py-3 bg-secondary/50 border-b border-border/50">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-destructive/60" />
                  <div className="w-3 h-3 rounded-full bg-accent/60" />
                  <div className="w-3 h-3 rounded-full bg-primary/60" />
                </div>
                <div className="flex-1 mx-4">
                  <div className="bg-background rounded-md px-4 py-1.5 text-sm text-muted-foreground max-w-md mx-auto">
                    yourstore.growglobal.cloud
                  </div>
                </div>
              </div>
              <div className="aspect-[16/10] bg-gradient-to-br from-secondary/30 to-background p-8">
                <div className="h-full rounded-xl border-2 border-dashed border-border/50 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-16 h-16 gradient-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-glow">
                      <Sparkles className="w-8 h-8 text-primary-foreground" />
                    </div>
                    <p className="text-lg font-medium text-foreground mb-2">{t('heroYourStorePreview')}</p>
                    <p className="text-sm text-muted-foreground">{t('heroDragToCustomize')}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -right-4 top-1/4 p-4 rounded-xl bg-card shadow-card border border-border/50 animate-float hidden lg:block">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Globe className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-medium text-foreground">{t('heroNewOrder')}</p>
                  <p className="text-xs text-muted-foreground">{t('heroViaWhatsApp')}</p>
                </div>
              </div>
            </div>

            <div className="absolute -left-4 bottom-1/4 p-4 rounded-xl bg-card shadow-card border border-border/50 animate-float hidden lg:block" style={{ animationDelay: "2s" }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="text-xs font-medium text-foreground">{formatPrice(249)}</p>
                  <p className="text-xs text-muted-foreground">{t('heroPaymentReceived')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
