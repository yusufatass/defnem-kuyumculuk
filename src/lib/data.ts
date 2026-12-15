import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient, isSupabaseConfigured } from "./supabase/public";
import {
  demoCategories,
  demoCollectionProducts,
  demoCollections,
  demoPosts,
  demoProducts,
  demoSettings,
} from "./demo-data";
import type { Banner, Category, CategoryWithChildren, Collection, Post, Product, SiteSettings } from "./types";

/**
 * Vitrin için tüm veri okumaları. Sonuçlar önbelleklenir; admin panelinde bir değişiklik
 * kaydedilince ilgili tag `updateTag(TAGS.x)` ile temizlenir ve site anında güncellenir.
 *
 * Supabase henüz bağlanmadıysa (.env.local yoksa) demo veri döner.
 */
export const TAGS = {
  categories: "categories",
  products: "products",
  settings: "settings",
  collections: "collections",
  banners: "banners",
  posts: "posts",
} as const;

export async function getCategoryTree(): Promise<CategoryWithChildren[]> {
  "use cache";
  cacheTag(TAGS.categories);
  cacheLife("hours");

  let rows: Category[] = demoCategories;

  if (isSupabaseConfigured) {
    const { data, error } = await createPublicClient()
      .from("categories")
      .select("*")
      .order("sort_order");
    if (error) console.error("[getCategoryTree]", error.message);
    rows = data ?? [];
  }

  return rows
    .filter((c) => !c.parent_id)
    .map((root) => ({ ...root, children: rows.filter((c) => c.parent_id === root.id) }));
}

export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  "use cache";
  cacheTag(TAGS.products);
  cacheLife("hours");

  if (!isSupabaseConfigured) return demoProducts.slice(0, limit);

  const { data, error } = await createPublicClient()
    .from("products")
    .select("*, product_images(*)")
    .eq("is_featured", true)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) console.error("[getFeaturedProducts]", error.message);
  return data ?? [];
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  "use cache";
  cacheTag(TAGS.products);
  cacheLife("hours");

  if (!isSupabaseConfigured) return demoProducts.find((p) => p.slug === slug) ?? null;

  const { data, error } = await createPublicClient()
    .from("products")
    .select("*, product_images(*), product_stones(*)")
    .eq("slug", slug)
    .maybeSingle();
  if (error) console.error("[getProductBySlug]", error.message);
  return data ?? null;
}

/** Aynı kategoriden, verilen ürün hariç en yeni ürünler */
export async function getRelatedProducts(
  categoryId: string | null,
  excludeId: string,
  limit = 4,
): Promise<Product[]> {
  "use cache";
  cacheTag(TAGS.products);
  cacheLife("hours");

  if (!categoryId) return [];

  if (!isSupabaseConfigured) {
    return demoProducts
      .filter((p) => p.category_id === categoryId && p.id !== excludeId)
      .slice(0, limit);
  }

  const { data, error } = await createPublicClient()
    .from("products")
    .select("*, product_images(*)")
    .eq("category_id", categoryId)
    .neq("id", excludeId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) console.error("[getRelatedProducts]", error.message);
  return data ?? [];
}

/** Verilen kategorilerdeki tüm aktif ürünler. Filtre ve sıralama sayfada bellekte yapılır. */
export async function getCategoryProducts(categoryIds: string[]): Promise<Product[]> {
  "use cache";
  cacheTag(TAGS.products);
  cacheLife("hours");

  if (categoryIds.length === 0) return [];

  if (!isSupabaseConfigured) {
    return demoProducts.filter((p) => p.category_id && categoryIds.includes(p.category_id));
  }

  const { data, error } = await createPublicClient()
    .from("products")
    .select("*, product_images(*)")
    .in("category_id", categoryIds)
    .order("created_at", { ascending: false });
  if (error) console.error("[getCategoryProducts]", error.message);
  return data ?? [];
}

/** Build sırasında önceden üretilecek ürün sayfaları */
export async function getProductSlugs(limit = 50): Promise<string[]> {
  "use cache";
  cacheTag(TAGS.products);
  cacheLife("hours");

  if (!isSupabaseConfigured) return demoProducts.map((p) => p.slug);

  const { data, error } = await createPublicClient()
    .from("products")
    .select("slug")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) console.error("[getProductSlugs]", error.message);
  return (data ?? []).map((r: { slug: string }) => r.slug);
}

/** Anasayfa hero'su için yayındaki bannerlar, sıralı */
export async function getActiveBanners(): Promise<Banner[]> {
  "use cache";
  cacheTag(TAGS.banners);
  cacheLife("hours");

  if (!isSupabaseConfigured) return [];

  const { data, error } = await createPublicClient()
    .from("banners")
    .select("*")
    .order("sort_order")
    .order("created_at");
  if (error) console.error("[getActiveBanners]", error.message);
  return data ?? [];
}

export interface CollectionWithCount extends Collection {
  /** Koleksiyondaki yayında ürün sayısı */
  product_count: number;
}

/** Yayındaki koleksiyonlar, sıralı ve yayındaki ürün sayılarıyla */
export async function getCollections(): Promise<CollectionWithCount[]> {
  "use cache";
  cacheTag(TAGS.collections, TAGS.products);
  cacheLife("hours");

  if (!isSupabaseConfigured) {
    return demoCollections.map((c) => ({ ...c, product_count: demoCollectionProducts[c.id]?.length ?? 0 }));
  }

  // Yayında olmayan ürünler RLS yüzünden "products: null" gelir; sayıma katılmaz.
  const { data, error } = await createPublicClient()
    .from("collections")
    .select("*, product_collections(products(id))")
    .order("sort_order")
    .order("name");
  if (error) console.error("[getCollections]", error.message);

  return (data ?? []).map(({ product_collections, ...c }) => ({
    ...(c as Collection),
    product_count: (product_collections as { products: unknown }[]).filter((l) => l.products).length,
  }));
}

export async function getCollectionBySlug(slug: string): Promise<Collection | null> {
  "use cache";
  cacheTag(TAGS.collections);
  cacheLife("hours");

  if (!isSupabaseConfigured) return demoCollections.find((c) => c.slug === slug) ?? null;

  const { data, error } = await createPublicClient().from("collections").select("*").eq("slug", slug).maybeSingle();
  if (error) console.error("[getCollectionBySlug]", error.message);
  return data ?? null;
}

/** Koleksiyondaki yayındaki ürünler. Filtre ve sıralama sayfada bellekte yapılır. */
export async function getCollectionProducts(collectionId: string): Promise<Product[]> {
  "use cache";
  cacheTag(TAGS.collections, TAGS.products);
  cacheLife("hours");

  if (!isSupabaseConfigured) {
    const ids = demoCollectionProducts[collectionId] ?? [];
    return demoProducts.filter((p) => ids.includes(p.id));
  }

  const { data, error } = await createPublicClient()
    .from("products")
    .select("*, product_images(*), product_collections!inner(collection_id)")
    .eq("product_collections.collection_id", collectionId)
    .order("created_at", { ascending: false });
  if (error) console.error("[getCollectionProducts]", error.message);
  // Satırlardaki "product_collections" alanı yalnızca filtre içindir; arayüzde kullanılmaz.
  return data ?? [];
}

export async function getCollectionSlugs(): Promise<string[]> {
  "use cache";
  cacheTag(TAGS.collections);
  cacheLife("hours");

  if (!isSupabaseConfigured) return demoCollections.map((c) => c.slug);

  const { data, error } = await createPublicClient().from("collections").select("slug");
  if (error) console.error("[getCollectionSlugs]", error.message);
  return (data ?? []).map((r: { slug: string }) => r.slug);
}

/** Liste için yayındaki yazılar (içerik hariç), en yeni önce */
export type PostSummary = Omit<Post, "content">;

export async function getPosts(): Promise<PostSummary[]> {
  "use cache";
  cacheTag(TAGS.posts);
  cacheLife("hours");

  if (!isSupabaseConfigured) {
    return demoPosts.map((p) => ({
      id: p.id, title: p.title, slug: p.slug, excerpt: p.excerpt,
      cover_url: p.cover_url, is_published: p.is_published, published_at: p.published_at,
    }));
  }

  const { data, error } = await createPublicClient()
    .from("posts")
    .select("id, title, slug, excerpt, cover_url, is_published, published_at, updated_at")
    .order("published_at", { ascending: false });
  if (error) console.error("[getPosts]", error.message);
  return data ?? [];
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  "use cache";
  cacheTag(TAGS.posts);
  cacheLife("hours");

  if (!isSupabaseConfigured) return demoPosts.find((p) => p.slug === slug) ?? null;

  const { data, error } = await createPublicClient().from("posts").select("*").eq("slug", slug).maybeSingle();
  if (error) console.error("[getPostBySlug]", error.message);
  return data ?? null;
}

export async function getPostSlugs(): Promise<string[]> {
  "use cache";
  cacheTag(TAGS.posts);
  cacheLife("hours");

  if (!isSupabaseConfigured) return demoPosts.map((p) => p.slug);

  const { data, error } = await createPublicClient().from("posts").select("slug");
  if (error) console.error("[getPostSlugs]", error.message);
  return (data ?? []).map((r: { slug: string }) => r.slug);
}

export interface SitemapData {
  categories: { slug: string; updated_at?: string }[];
  products: { slug: string; updated_at?: string }[];
  collections: { slug: string; updated_at?: string }[];
  posts: { slug: string; updated_at?: string }[];
}

/** Sitemap için yayındaki tüm sayfaların slug'ları ve son güncellenme tarihleri */
export async function getSitemapData(): Promise<SitemapData> {
  "use cache";
  cacheTag(TAGS.categories, TAGS.products, TAGS.collections, TAGS.posts);
  cacheLife("hours");

  if (!isSupabaseConfigured) {
    return {
      categories: demoCategories.map((c) => ({ slug: c.slug })),
      products: demoProducts.map((p) => ({ slug: p.slug })),
      collections: demoCollections.map((c) => ({ slug: c.slug })),
      posts: demoPosts.map((p) => ({ slug: p.slug, updated_at: p.published_at ?? undefined })),
    };
  }

  const db = createPublicClient();
  const [categories, products, collections, posts] = await Promise.all(
    (["categories", "products", "collections", "posts"] as const).map(async (table) => {
      const { data, error } = await db.from(table).select("slug, updated_at");
      if (error) console.error(`[getSitemapData:${table}]`, error.message);
      return (data ?? []) as { slug: string; updated_at?: string }[];
    }),
  );

  // Yayında olmayan üst kategorinin alt kategorileri sitede açılmaz; sitemap'e de girmesin
  const tree = await getCategoryTree();
  const visible = new Set(tree.flatMap((r) => [r.slug, ...r.children.map((c) => c.slug)]));

  return { categories: categories.filter((c) => visible.has(c.slug)), products, collections, posts };
}

export async function getSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("days");

  if (!isSupabaseConfigured) return demoSettings;

  const { data, error } = await createPublicClient().from("settings").select("*").eq("id", 1).single();
  if (error) console.error("[getSettings]", error.message);
  return data ?? demoSettings;
}

export async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
