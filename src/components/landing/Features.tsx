import { 
  MousePointer2, 
  Layers, 
  MessageCircle, 
  CreditCard, 
  Package, 
  BarChart3,
  Smartphone,
  Zap
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export const Features = () => {
  const { t } = useLanguage();

  const features = [
    {
      icon: MousePointer2,
      title: t('featureDragDrop'),
      description: t('featureDragDropDesc'),
      color: "primary",
    },
    {
      icon: Layers,
      title: t('featureReadyMade'),
      description: t('featureReadyMadeDesc'),
      color: "accent",
    },
    {
      icon: MessageCircle,
      title: t('featureWhatsApp'),
      description: t('featureWhatsAppDesc'),
      color: "primary",
    },
    {
      icon: CreditCard,
      title: t('featureStripe'),
      description: t('featureStripeDesc'),
      color: "accent",
    },
    {
      icon: Package,
      title: t('featureInventory'),
      description: t('featureInventoryDesc'),
      color: "primary",
    },
    {
      icon: BarChart3,
      title: t('featureAnalytics'),
      description: t('featureAnalyticsDesc'),
      color: "accent",
    },
    {
      icon: Smartphone,
      title: t('featureMobile'),
      description: t('featureMobileDesc'),
      color: "primary",
    },
    {
      icon: Zap,
      title: t('featureFast'),
      description: t('featureFastDesc'),
      color: "accent",
    },
  ];

  return (
    <section id="features" className="py-24 bg-background relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      <div className="container mx-auto px-4">
        {/* Section header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            {t('features')}
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            {t('featuresTitle')}{" "}
            <span className="text-gradient">{t('featuresTitleHighlight')}</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            {t('featuresSubtitle')}
          </p>
        </div>

        {/* Features grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="group p-6 rounded-2xl bg-card border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-card"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110 ${
                feature.color === "primary" ? "bg-primary/10" : "bg-accent/10"
              }`}>
                <feature.icon className={`w-6 h-6 ${
                  feature.color === "primary" ? "text-primary" : "text-accent"
                }`} />
              </div>
              <h3 className="font-display font-semibold text-lg text-foreground mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
