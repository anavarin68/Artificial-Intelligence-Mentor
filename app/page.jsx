import HeroSection from "@/components/hero";
import FeaturesSection from "@/components/features-section";
import HowItWorksSection from "@/components/how-it-works-section";
import TestimonialsSection from "@/components/testimonials-section";
import FAQSection from "@/components/faq-section";
import CTASection from "@/components/cta-section";

export default function HomePage() {
  return (
    <div className="w-full overflow-hidden">
      <div className="container mx-auto px-4">
        <HeroSection />
      </div>
      <FeaturesSection />
      <div className="container mx-auto px-4">
        <HowItWorksSection />
      </div>
      <TestimonialsSection />
      <div className="container mx-auto px-4">
        <FAQSection />
      </div>
      <CTASection />
    </div>
  );
}
