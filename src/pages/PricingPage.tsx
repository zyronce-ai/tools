import { SEO } from "@/components/SEO";
import { PricingSection } from "@/components/PricingSection";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const PricingPage = () => {
  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Pricing"
        description="Plans for NayraTools: a free tier with chatbot and keyword tools, and paid plans for sellers listing every week."
        path="/pricing"
      />
      <SiteHeader />
      <main>
        <PricingSection showHeader={true} showTable={true} />
      </main>
      <SiteFooter />
    </div>
  );
};

export default PricingPage;
