import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/landing/hero";
import { WorldMap } from "@/components/landing/world-map";
import { BentoGrid } from "@/components/landing/bento";
import { IdePreview } from "@/components/landing/ide-preview";
import { BuildsSection } from "@/components/landing/builds-section";
import { MentorSection } from "@/components/landing/mentor-section";
import { StatsSection } from "@/components/landing/stats-section";
import { PricingTeaser } from "@/components/landing/pricing-teaser";
import { Faq } from "@/components/landing/faq";

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <Hero />
        <WorldMap />
        <BentoGrid />
        <IdePreview />
        <BuildsSection />
        <MentorSection />
        <StatsSection />
        <PricingTeaser />
        <Faq />
      </main>
      <Footer />
    </div>
  );
}
