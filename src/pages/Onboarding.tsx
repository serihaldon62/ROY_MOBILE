import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";
import { Helmet } from "react-helmet-async";

const Onboarding = () => {
  return (
    <>
      <Helmet>
        <title>Set Up Your Store | QuickStore.AI</title>
        <meta
          name="description"
          content="Complete your store setup with our guided onboarding wizard. Configure business details, payments, delivery, and branding."
        />
      </Helmet>
      <OnboardingWizard />
    </>
  );
};

export default Onboarding;
