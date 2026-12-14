"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { TAGS } from "@/lib/data";
import { slugify } from "@/lib/slug";
import {
  MEDIA_BUCKET,
  storagePathFromUrl,
  type ActionResult,
  type ProductInput,
} from "@/lib/admin/product-input";

const nullIfEmpty = (v: string) => (v.trim() === "" ? null : v.trim());

export async function saveProduct(input: ProductInput): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  // --- Doğrulama -------------------------------------------------------
  const name = input.name.trim();
  if (!name) return { ok: false, error: "Ürün adı zorunlu." };
  const slug = slugify(input.slug || name);
  if (!slug) return { ok: false, error: "Geçerli bir URL (slug) oluşturulamadı." };
  if (input.price != null && input.price < 0) return { ok: false, error: "Fiyat negatif olamaz." };
  if (input.sale_price != null && input.price != null && input.sale_price > input.price) {
    return { ok: false, error: "İndirimli fiyat, normal fiyattan büyük olamaz." };
  }

  const row = {
    name,
    slug,
    sku: nullIfEmpty(input.sku),
    category_id: input.category_id || null,
    description: nullIfEmpty(input.description),
    metal: input.metal,
    ayar: input.ayar,
    color: input.color,
    gram: input.gram,
    price: input.price,
    sale_price: input.sale_price,
    show_price: input.show_price,
    sizes: input.sizes.split(",").map((s) => s.trim()).filter(Boolean),
    stock_status: input.stock_status,
    is_new: input.is_new,
    is_featured: input.is_featured,
    is_active: input.is_active,
  };

  // --- Ürünü kaydet ----------------------------------------------------
  let id = input.id;
  let oldImageUrls: string[] = [];

  if (id) {
    const { data: old } = await supabase.from("product_images").select("url").eq("product_id", id);
    oldImageUrls = (old ?? []).map((i) => i.url);

    const { error } = await supabase.from("products").update(row).eq("id", id);
    if (error) return { ok: false, error: friendlyError(error) };
  } else {
    const { data, error } = await supabase.from("products").insert(row).select("id").single();
    if (error) return { ok: false, error: friendlyError(error) };
    id = data.id as string;
  }

  // --- Görseller (sıralı; ilki kapak) ----------------------------------
  await supabase.from("product_images").delete().eq("product_id", id);
  if (input.images.length) {
    const { error } = await supabase.from("product_images").insert(
      input.images.map((img, i) => ({
        product_id: id,
        url: img.url,
        alt: nullIfEmpty(img.alt) ?? name,
        sort_order: i,
        is_cover: i === 0,
      })),
    );
    if (error) return { ok: false, error: friendlyError(error) };
  }

  // Formdan kaldırılan görselleri depodan da sil
  const keep = new Set(input.images.map((i) => i.url));
  const removed = oldImageUrls.filter((u) => !keep.has(u)).map(storagePathFromUrl).filter(Boolean) as string[];
  if (removed.length) await supabase.storage.from(MEDIA_BUCKET).remove(removed);

  // --- Taşlar ----------------------------------------------------------
  await supabase.from("product_stones").delete().eq("product_id", id);
  const stones = input.stones.filter((s) => s.stone_type.trim());
  if (stones.length) {
    const { error } = await supabase.from("product_stones").insert(
      stones.map((s) => ({
        product_id: id,
        stone_type: s.stone_type.trim(),
        count: s.count,
        carat: s.carat,
        color: nullIfEmpty(s.color),
        clarity: nullIfEmpty(s.clarity),
        shape: nullIfEmpty(s.shape),
      })),
    );
    if (error) return { ok: false, error: friendlyError(error) };
  }

  updateTag(TAGS.products);
  return { ok: true, id };
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  const { data: images } = await supabase.from("product_images").select("url").eq("product_id", id);
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) return { ok: false, error: friendlyError(error) };

  const paths = (images ?? []).map((i) => storagePathFromUrl(i.url)).filter(Boolean) as string[];
  if (paths.length) await supabase.storage.from(MEDIA_BUCKET).remove(paths);

  updateTag(TAGS.products);
  return { ok: true };
}

export async function toggleProductField(
  id: string,
  field: "is_active" | "is_featured",
  value: boolean,
): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("products").update({ [field]: value }).eq("id", id);
  if (error) return { ok: false, error: friendlyError(error) };
  updateTag(TAGS.products);
  return { ok: true };
}

function friendlyError(error: { code?: string; message: string }) {
  if (error.code === "23505") {
    if (error.message.includes("slug")) return "Bu URL (slug) başka bir üründe kullanılıyor.";
    if (error.message.includes("sku")) return "Bu ürün kodu başka bir üründe kullanılıyor.";
    return "Bu kayıt zaten mevcut.";
  }
  if (error.code === "42501") return "Bu işlem için yetkiniz yok.";
  console.error("[admin]", error);
  return "Kaydedilemedi: " + error.message;
}
