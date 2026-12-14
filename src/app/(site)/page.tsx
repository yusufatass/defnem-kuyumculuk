import { Hero } from "@/components/home/hero";
import { BannerHero } from "@/components/home/banner-hero";
import { CategoryShowcase } from "@/components/home/category-showcase";
import { CollectionStrip } from "@/components/home/collection-strip";
import { FeaturedProducts } from "@/components/home/featured-products";
import { BrandStory } from "@/components/home/brand-story";
import {
  getActiveBanners,
  getCategoryTree,
  getCollections,
  getFeaturedProducts,
  getSettings,
} from "@/lib/data";

export default async function HomePage() {
  const [banners, categories, collections, products, settings] = await Promise.all([
    getActiveBanners(),
    getCategoryTree(),
    getCollections(),
    getFeaturedProducts(8),
    getSettings(),
  ]);

  return (
    <>
      {/* Yayında banner yoksa sabit hero */}
      {banners.length > 0 ? <BannerHero banners={banners} /> : <Hero />}
      <CategoryShowcase categories={categories} />
      <CollectionStrip collections={collections} />
      <FeaturedProducts products={products} />
      <BrandStory settings={settings} />
    </>
  );
}
