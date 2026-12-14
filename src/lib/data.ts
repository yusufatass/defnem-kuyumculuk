import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient, isSupabaseConfigured } from "./supabase/public";
import { demoCategories, demoProducts, demoSettings } from "./demo-data";
import type { Category, CategoryWithChildren, Product, SiteSettings } from "./types";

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
