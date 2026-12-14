import { Hero } from "@/components/home/hero";
import { CategoryShowcase } from "@/components/home/category-showcase";
import { FeaturedProducts } from "@/components/home/featured-products";
import { BrandStory } from "@/components/home/brand-story";
import { getCategoryTree, getFeaturedProducts, getSettings } from "@/lib/data";

export default async function HomePage() {
  const [categories, products, settings] = await Promise.all([
    getCategoryTree(),
    getFeaturedProducts(8),
    getSettings(),
  ]);

  return (
    <>
      <Hero />
      <CategoryShowcase categories={categories} />
      <FeaturedProducts products={products} />
      <BrandStory settings={settings} />
    </>
  );
}
