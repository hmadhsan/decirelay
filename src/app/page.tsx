import { getServerSession } from "@/lib/server-session";
import Navbar from "@/components/navbar/navbar";
import HeroSection from "@/components/landing/hero-section";
import ProblemSection from "@/components/landing/problem-section";
import HowItWorksSection from "@/components/landing/how-it-works-section";
import FeaturesSection from "@/components/landing/features-section";
import ProductPreviewSection from "@/components/landing/product-preview-section";
import FinalCtaSection from "@/components/landing/final-cta-section";
import Footer from "@/components/landing/footer";

export default async function LandingPage() {
  const session = await getServerSession();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar session={session} />
      <HeroSection session={session} />
      <ProblemSection />
      <HowItWorksSection />
      <FeaturesSection />
      <ProductPreviewSection />
      <FinalCtaSection session={session} />
      <Footer />
    </div>
  );
}
