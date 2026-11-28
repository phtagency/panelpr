import { Suspense } from "react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import StructuredData from "@/components/StructuredData";
import HomepageSkeleton from "@/components/sections/HomepageSkeleton";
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
import { getPublicSiteSettings } from "@/lib/admin/site-settings";

export const metadata = {
  alternates: { canonical: "/" },
};

async function HomepageContent() {
  const settings = await getPublicSiteSettings();
  const content = settings.homeContent;

  return (
    <>
      <StructuredData />
      <main>
        <HeroSection content={content.hero} />
        <PublicationBar content={content.publicationBar} />
        <ServicesSection content={content.services} />
        <KnowledgeShowcase content={content.knowledgeShowcase} />
        <PricingSection content={content.pricing} />
        <DigitalPrSection content={content.digitalPr} />
        <EntityAuthoritySection content={content.entityAuthority} />
        <CaseStudiesSection content={content.ourWork} />
        <ProcessSection content={content.process} />
        <AudienceSection content={content.audience} />
        <FounderSection content={content.founder} />
        <FaqSection content={content.faq} />
        <FinalCtaSection content={content.finalCta} />
      </main>
    </>
  );
}

export default function Home() {
  return (
    <>
      <SiteHeader />
      <Suspense fallback={<HomepageSkeleton />}>
        <HomepageContent />
      </Suspense>
      <SiteFooter />
    </>
  );
}
