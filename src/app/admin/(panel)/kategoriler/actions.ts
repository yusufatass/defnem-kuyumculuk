"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { TAGS } from "@/lib/data";
import { slugify } from "@/lib/slug";
import { dbError } from "@/lib/admin/db-error";
import { reorderRows, type AdminSupabase } from "@/lib/admin/reorder";
import { MEDIA_BUCKET, storagePathFromUrl, type ActionResult } from "@/lib/admin/product-input";
import type { CategoryInput } from "@/lib/admin/category-input";

type Supabase = AdminSupabase;

const friendlyError = (error: { code?: string; message: string }) =>
  dbError(error, { slug: "Bu URL (slug) başka bir kategoride kullanılıyor." });

/** Aynı seviyedeki kategoriler (üst kategoriler ya da bir üstün çocukları) */
function siblingsQuery(supabase: Supabase, parentId: string | null) {
  const q = supabase.from("categories").select("id, sort_order");
  return parentId ? q.eq("parent_id", parentId) : q.is("parent_id", null);
}

async function nextSortOrder(supabase: Supabase, parentId: string | null) {
  const { data } = await siblingsQuery(supabase, parentId).order("sort_order", { ascending: false }).limit(1);
  return (data?.[0]?.sort_order ?? 0) + 1;
}

async function removeImage(supabase: Supabase, url: string | null | undefined) {
  const path = url ? storagePathFromUrl(url) : null;
  if (path) await supabase.storage.from(MEDIA_BUCKET).remove([path]);
}

export async function saveCategory(input: CategoryInput): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  // --- Doğrulama -------------------------------------------------------
  const name = input.name.trim();
  if (!name) return { ok: false, error: "Kategori adı zorunlu." };

  const parentId = input.parent_id || null;
  let parentSlug: string | null = null;

  if (parentId) {
    if (parentId === input.id) return { ok: false, error: "Bir kategori kendi altına taşınamaz." };

    const { data: parent } = await supabase
      .from("categories")
      .select("slug, parent_id")
      .eq("id", parentId)
      .maybeSingle();
    if (!parent) return { ok: false, error: "Seçilen üst kategori bulunamadı." };
    if (parent.parent_id) {
      return { ok: false, error: "Alt kategorinin altına kategori eklenemez (en fazla iki seviye)." };
    }
    parentSlug = parent.slug;

    if (input.id) {
      const { count } = await supabase
        .from("categories")
        .select("id", { count: "exact", head: true })
        .eq("parent_id", input.id);
      if (count) {
        return { ok: false, error: "Bu kategorinin alt kategorileri var; başka bir kategorinin altına taşınamaz." };
      }
    }
  }

  const slug = slugify(input.slug || (parentSlug ? `${parentSlug}-${name}` : name));
  if (!slug) return { ok: false, error: "Geçerli bir URL (slug) oluşturulamadı." };

  const row = {
    name,
    slug,
    parent_id: parentId,
    description: input.description.trim() || null,
    image_url: input.image_url || null,
    is_active: input.is_active,
  };

  // --- Kaydet ----------------------------------------------------------
  let id = input.id;

  if (id) {
    const { data: old } = await supabase
      .from("categories")
      .select("image_url, parent_id")
      .eq("id", id)
      .maybeSingle();
    if (!old) return { ok: false, error: "Kategori bulunamadı." };

    // Üst kategori değiştiyse yeni seviyenin sonuna ekle
    const moved = (old.parent_id ?? null) !== parentId;
    const { error } = await supabase
      .from("categories")
      .update(moved ? { ...row, sort_order: await nextSortOrder(supabase, parentId) } : row)
      .eq("id", id);
    if (error) return { ok: false, error: friendlyError(error) };

    if (old.image_url && old.image_url !== row.image_url) await removeImage(supabase, old.image_url);
  } else {
    const { data, error } = await supabase
      .from("categories")
      .insert({ ...row, sort_order: await nextSortOrder(supabase, parentId) })
      .select("id")
      .single();
    if (error) return { ok: false, error: friendlyError(error) };
    id = data.id as string;
  }

  updateTag(TAGS.categories);
  return { ok: true, id };
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  // Veritabanında alt kategoriler "on delete cascade"; sessizce silinmemeleri için burada engelliyoruz.
  const [{ count: children }, { count: products }] = await Promise.all([
    supabase.from("categories").select("id", { count: "exact", head: true }).eq("parent_id", id),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("category_id", id),
  ]);
  if (children) {
    return { ok: false, error: `Bu kategorinin ${children} alt kategorisi var. Önce onları silin ya da taşıyın.` };
  }
  if (products) {
    return {
      ok: false,
      error: `Bu kategoride ${products} ürün var. Ürünleri başka kategoriye taşıyın ya da kategoriyi yayından kaldırın.`,
    };
  }

  const { data: old } = await supabase.from("categories").select("image_url").eq("id", id).maybeSingle();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) return { ok: false, error: friendlyError(error) };
  await removeImage(supabase, old?.image_url);

  updateTag(TAGS.categories);
  return { ok: true };
}

export async function toggleCategoryActive(id: string, value: boolean): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("categories").update({ is_active: value }).eq("id", id);
  if (error) return { ok: false, error: friendlyError(error) };
  updateTag(TAGS.categories);
  return { ok: true };
}

/** Kategoriyi kendi seviyesinde bir yukarı/aşağı taşır; sıra numaralarını 1..n olarak yeniden yazar. */
export async function moveCategory(id: string, direction: "up" | "down"): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  const { data: current } = await supabase.from("categories").select("parent_id").eq("id", id).maybeSingle();
  if (!current) return { ok: false, error: "Kategori bulunamadı." };

  const { data: siblings, error } = await siblingsQuery(supabase, current.parent_id)
    .order("sort_order")
    .order("name");
  if (error) return { ok: false, error: friendlyError(error) };

  const failed = await reorderRows(supabase, "categories", siblings ?? [], id, direction);
  if (failed) return { ok: false, error: "Sıralama kaydedilemedi: " + failed };

  updateTag(TAGS.categories);
  return { ok: true };
}
