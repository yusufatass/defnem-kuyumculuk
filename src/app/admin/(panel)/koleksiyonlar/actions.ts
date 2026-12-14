"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { TAGS } from "@/lib/data";
import { slugify } from "@/lib/slug";
import { dbError } from "@/lib/admin/db-error";
import { reorderRows, type AdminSupabase } from "@/lib/admin/reorder";
import { MEDIA_BUCKET, storagePathFromUrl, type ActionResult } from "@/lib/admin/product-input";
import type { CollectionInput } from "@/lib/admin/collection-input";

const friendlyError = (error: { code?: string; message: string }) =>
  dbError(error, { slug: "Bu URL (slug) başka bir koleksiyonda kullanılıyor." });

async function removeImage(supabase: AdminSupabase, url: string | null | undefined) {
  const path = url ? storagePathFromUrl(url) : null;
  if (path) await supabase.storage.from(MEDIA_BUCKET).remove([path]);
}

export async function saveCollection(input: CollectionInput): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  const name = input.name.trim();
  if (!name) return { ok: false, error: "Koleksiyon adı zorunlu." };
  const slug = slugify(input.slug || name);
  if (!slug) return { ok: false, error: "Geçerli bir URL (slug) oluşturulamadı." };

  const row = {
    name,
    slug,
    description: input.description.trim() || null,
    cover_url: input.cover_url || null,
    is_active: input.is_active,
  };

  // --- Koleksiyonu kaydet ----------------------------------------------
  let id = input.id;

  if (id) {
    const { data: old } = await supabase.from("collections").select("cover_url").eq("id", id).maybeSingle();
    if (!old) return { ok: false, error: "Koleksiyon bulunamadı." };

    const { error } = await supabase.from("collections").update(row).eq("id", id);
    if (error) return { ok: false, error: friendlyError(error) };

    if (old.cover_url && old.cover_url !== row.cover_url) await removeImage(supabase, old.cover_url);
  } else {
    const { data: last } = await supabase
      .from("collections")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1);
    const { data, error } = await supabase
      .from("collections")
      .insert({ ...row, sort_order: (last?.[0]?.sort_order ?? 0) + 1 })
      .select("id")
      .single();
    if (error) return { ok: false, error: friendlyError(error) };
    id = data.id as string;
  }

  // --- Ürünler (listeyi baştan yaz) ------------------------------------
  const productIds = [...new Set(input.product_ids)];
  const { error: clearError } = await supabase.from("product_collections").delete().eq("collection_id", id);
  if (clearError) return { ok: false, error: friendlyError(clearError) };

  if (productIds.length) {
    const { error } = await supabase
      .from("product_collections")
      .insert(productIds.map((product_id) => ({ product_id, collection_id: id })));
    if (error) return { ok: false, error: friendlyError(error) };
  }

  updateTag(TAGS.collections);
  return { ok: true, id };
}

export async function deleteCollection(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  // Ürün bağlantıları (product_collections) veritabanında cascade ile silinir; ürünler etkilenmez.
  const { data: old } = await supabase.from("collections").select("cover_url").eq("id", id).maybeSingle();
  const { error } = await supabase.from("collections").delete().eq("id", id);
  if (error) return { ok: false, error: friendlyError(error) };
  await removeImage(supabase, old?.cover_url);

  updateTag(TAGS.collections);
  return { ok: true };
}

export async function toggleCollectionActive(id: string, value: boolean): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("collections").update({ is_active: value }).eq("id", id);
  if (error) return { ok: false, error: friendlyError(error) };
  updateTag(TAGS.collections);
  return { ok: true };
}

export async function moveCollection(id: string, direction: "up" | "down"): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  const { data: rows, error } = await supabase
    .from("collections")
    .select("id, sort_order")
    .order("sort_order")
    .order("name");
  if (error) return { ok: false, error: friendlyError(error) };

  const failed = await reorderRows(supabase, "collections", rows ?? [], id, direction);
  if (failed) return { ok: false, error: "Sıralama kaydedilemedi: " + failed };

  updateTag(TAGS.collections);
  return { ok: true };
}
