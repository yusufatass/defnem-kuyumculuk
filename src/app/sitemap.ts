import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { getSitemapData, TAGS } from "@/lib/data";
import { absoluteUrl } from "@/lib/site";

/**
 * /sitemap.xml: yayındaki tüm sayfalar. Önbellekli olarak üretilir;
 * admin'de bir kayıt değişince ilgili etiketle yenilenir.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheTag(TAGS.categories, TAGS.products, TAGS.collections, TAGS.posts);
  cacheLife("hours");

  const { categories, products, collections, posts } = await getSitemapData();
  const entry = (path: string, updated_at: string | undefined, priority: number): MetadataRoute.Sitemap[number] => ({
    url: absoluteUrl(path),
    ...(updated_at && { lastModified: updated_at }),
    priority,
  });

  return [
    { url: absoluteUrl("/"), priority: 1 },
    { url: absoluteUrl("/koleksiyonlar"), priority: 0.7 },
    { url: absoluteUrl("/rehber"), priority: 0.6 },
    { url: absoluteUrl("/hakkimizda"), priority: 0.5 },
    { url: absoluteUrl("/iletisim"), priority: 0.6 },
    ...categories.map((c) => entry(`/kategori/${c.slug}`, c.updated_at, 0.8)),
    ...products.map((p) => entry(`/urun/${p.slug}`, p.updated_at, 0.9)),
    ...collections.map((c) => entry(`/koleksiyonlar/${c.slug}`, c.updated_at, 0.7)),
    ...posts.map((p) => entry(`/rehber/${p.slug}`, p.updated_at, 0.6)),
  ];
}
