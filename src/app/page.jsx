import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import StructuredData from "@/components/StructuredData";
import AudienceSection from "@/components/sections/AudienceSection";
import CaseStudiesSection from "@/components/sections/CaseStudiesSection";
import DigitalPrSection from "@/components/sections/DigitalPrSection";
import EntityAuthoritySection from "@/components/sections/EntityAuthoritySection";
import FaqSection from "@/components/sections/FaqSection";
import FinalCtaSection from "@/components/sections/FinalCtaSection";
import FounderSection from "@/components/sections/FounderSection";
import HeroSection from "@/components/sections/HeroSection";
import KnowledgeShowcase from "@/components/sections/KnowledgeShowcase";
import PricingSection from "@/components/sections/PricingSection";
import ProcessSection from "@/components/sections/ProcessSection";
import PublicationBar from "@/components/sections/PublicationBar";
import ServicesSection from "@/components/sections/ServicesSection";

export const metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <StructuredData />
      <SiteHeader />
      <main>
        <HeroSection />
        <PublicationBar />
        <ServicesSection />
        <KnowledgeShowcase />
        <PricingSection />
        <DigitalPrSection />
        <EntityAuthoritySection />
        <CaseStudiesSection />
        <ProcessSection />
        <AudienceSection />
        <FounderSection />
        <FaqSection />
        <FinalCtaSection />
      </main>
      <SiteFooter />
    </>
  );
}
