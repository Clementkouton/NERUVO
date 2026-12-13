import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/landing/hero";
import { BentoGrid } from "@/components/landing/bento";
import { MentorSection } from "@/components/landing/mentor-section";
import { PricingTeaser } from "@/components/landing/pricing-teaser";
import { Faq } from "@/components/landing/faq";

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <Hero />
        <BentoGrid />
        <MentorSection />
        <PricingTeaser />
        <Faq />
      </main>
      <Footer />
    </div>
  );
}
