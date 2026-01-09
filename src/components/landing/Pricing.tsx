import { Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export const Pricing = () => {
  const { t, formatPrice, regionInfo } = useLanguage();

  // Base prices in EUR
  const basePrices = {
    growth: 4.99,
    additional: 4.99,
  };

  const plans = [
    {
      name: t('pricingStarter'),
      price: t('pricingFree'),
      period: t('pricingForever'),
      description: t('pricingStarterDesc'),
      features: [
        t('pricing1Store'),
        t('pricingUpTo2Products'),
        t('pricingBasicAnalytics'),
        t('pricingAISetup'),
        t('pricingStripeCheckout'),
        t('pricingCommunitySupport'),
      ],
      cta: t('pricingStartFree'),
      popular: false,
    },
    {
      name: t('pricingGrowth'),
      price: formatPrice(basePrices.growth),
      period: t('pricingMonth'),
      description: t('pricingGrowthDesc'),
      features: [
        t('pricingUnlimitedStores'),
        t('pricing10ProductsIncluded'),
        `+${formatPrice(basePrices.additional)}/10 ${regionInfo.currency === 'INR' ? 'और प्रोडक्ट' : 'more products'}`,
        t('pricingAdvancedAnalytics'),
        t('pricingSocialSuite'),
        t('pricingPrioritySupport'),
        t('pricingCustomDomain'),
        t('pricingRemoveBadge'),
      ],
      cta: t('pricingStartGrowing'),
      popular: true,
    },
    {
      name: t('pricingEnterprise'),
      price: t('pricingCustom'),
      period: t('pricingContactUs'),
      description: t('pricingEnterpriseDesc'),
      features: [
        t('pricingUnlimitedEverything'),
        t('pricingDedicatedManager'),
        t('pricingApiAccess'),
        t('pricingWhiteLabel'),
        t('pricingSlaGuarantee'),
        t('pricingCustomIntegrations'),
        t('pricingPhoneSupport'),
        t('pricingTrainingOnboarding'),
      ],
      cta: t('pricingContactSales'),
      popular: false,
    },
  ];

  return (
    <section id="pricing" className="py-24 bg-background relative overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            {t('pricing')}
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            {t('pricingTitle')}{" "}
            <span className="text-gradient">{t('pricingTitleHighlight')}</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            {t('pricingSubtitle')}
          </p>
          {regionInfo.isEU && (
            <p className="text-sm text-muted-foreground mt-2">
              Prices shown in {regionInfo.currency}. VAT may apply based on your location.
            </p>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative p-8 rounded-2xl transition-all duration-300 ${
                plan.popular
                  ? "bg-card border-2 border-primary shadow-glow scale-105"
                  : "bg-card border border-border/50 hover:border-primary/30 hover:shadow-card"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full gradient-primary text-primary-foreground text-sm font-medium flex items-center gap-1.5 shadow-glow">
                  <Sparkles className="w-4 h-4" />
                  {t('pricingMostPopular')}
                </div>
              )}

              <div className="text-center mb-8">
                <h3 className="font-display font-semibold text-xl text-foreground mb-2">
                  {plan.name}
                </h3>
                <div className="mb-2">
                  <span className="font-display text-4xl font-bold text-foreground">
                    {plan.price}
                  </span>
                  <span className="text-muted-foreground text-sm ml-1">
                    {plan.period}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {plan.description}
                </p>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      plan.popular ? "bg-primary/10" : "bg-secondary"
                    }`}>
                      <Check className={`w-3 h-3 ${
                        plan.popular ? "text-primary" : "text-muted-foreground"
                      }`} />
                    </div>
                    <span className="text-sm text-foreground">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                variant={plan.popular ? "hero" : "outline"}
                size="lg"
                className="w-full"
                asChild
              >
                <Link to="/auth?mode=signup">{plan.cta}</Link>
              </Button>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <p className="text-muted-foreground">
            {t('pricingFaq')}{" "}
            <a href="#" className="text-primary hover:underline font-medium">
              {t('pricingCheckFaq')}
            </a>{" "}
            {t('pricingOr')}{" "}
            <a href="#" className="text-primary hover:underline font-medium">
              {t('pricingContactSupport')}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
};
