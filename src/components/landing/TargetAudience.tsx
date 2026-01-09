import { 
  Video, 
  Briefcase, 
  Music, 
  Store, 
  Shirt, 
  Code, 
  TrendingUp, 
  Rocket, 
  Globe, 
  Home 
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export const TargetAudience = () => {
  const { t } = useLanguage();

  const audiences = [
    {
      icon: Video,
      title: t('audienceCreators'),
      description: t('audienceCreatorsDesc'),
    },
    {
      icon: Briefcase,
      title: t('audienceFreelancers'),
      description: t('audienceFreelancersDesc'),
    },
    {
      icon: Music,
      title: t('audienceMusicians'),
      description: t('audienceMusiciansDesc'),
    },
    {
      icon: Store,
      title: t('audienceShopOwners'),
      description: t('audienceShopOwnersDesc'),
    },
    {
      icon: Shirt,
      title: t('audienceBoutique'),
      description: t('audienceBoutiqueDesc'),
    },
    {
      icon: Code,
      title: t('audienceWebDev'),
      description: t('audienceWebDevDesc'),
    },
    {
      icon: TrendingUp,
      title: t('audienceMarketers'),
      description: t('audienceMarketersDesc'),
    },
    {
      icon: Rocket,
      title: t('audienceHustlers'),
      description: t('audienceHustlersDesc'),
    },
    {
      icon: Globe,
      title: t('audienceTrading'),
      description: t('audienceTradingDesc'),
    },
    {
      icon: Home,
      title: t('audienceRealEstate'),
      description: t('audienceRealEstateDesc'),
    },
  ];

  return (
    <section id="audience" className="py-24 bg-secondary/30 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 -right-20 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -left-20 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        {/* Section header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            {t('targetAudience')}
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            {t('targetAudienceTitle')}{" "}
            <span className="text-gradient">{t('targetAudienceTitleHighlight')}</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            {t('targetAudienceSubtitle')}
          </p>
        </div>

        {/* Audience grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
          {audiences.map((audience, index) => (
            <div
              key={audience.title}
              className="group p-4 md:p-6 rounded-2xl bg-card border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-card text-center"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3 md:mb-4 transition-transform duration-300 group-hover:scale-110">
                <audience.icon className="w-6 h-6 md:w-7 md:h-7 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-sm md:text-base text-foreground mb-1 md:mb-2">
                {audience.title}
              </h3>
              <p className="text-xs md:text-sm text-muted-foreground leading-relaxed line-clamp-3">
                {audience.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
