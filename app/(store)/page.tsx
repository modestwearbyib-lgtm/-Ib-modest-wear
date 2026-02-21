import Hero from "@/components/Hero";
import CategorySection from "@/components/CategorySection";
import FeaturedProducts from "@/components/FeaturedProducts";
import FeatureBanner from "@/components/FeatureBanner";
import Newsletter from "@/components/Newsletter";

export default function Home() {
  return (
    <>
      <Hero />
      <FeatureBanner />
      <CategorySection />
      <FeaturedProducts />
      <Newsletter />
    </>
  );
}
