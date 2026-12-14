"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { TAGS } from "@/lib/data";
import { dbError } from "@/lib/admin/db-error";
import { reorderRows, type AdminSupabase } from "@/lib/admin/reorder";
import { MEDIA_BUCKET, storagePathFromUrl, type ActionResult } from "@/lib/admin/product-input";
import { normalizeLink, type BannerInput } from "@/lib/admin/banner-input";

async function removeImage(supabase: AdminSupabase, url: string | null | undefined) {
  const path = url ? storagePathFromUrl(url) : null;
  if (path) await supabase.storage.from(MEDIA_BUCKET).remove([path]);
}

export async function saveBanner(input: BannerInput): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  if (!input.image_url) return { ok: false, error: "Banner görseli zorunlu." };
  const link = normalizeLink(input.link_url);
  if ("error" in link) return { ok: false, error: link.error };

  const row = {
    title: input.title.trim() || null,
    subtitle: input.subtitle.trim() || null,
    image_url: input.image_url,
    link_url: link.url,
    is_active: input.is_active,
  };

  let id = input.id;

  if (id) {
    const { data: old } = await supabase.from("banners").select("image_url").eq("id", id).maybeSingle();
    if (!old) return { ok: false, error: "Banner bulunamadı." };

    const { error } = await supabase.from("banners").update(row).eq("id", id);
    if (error) return { ok: false, error: dbError(error) };

    if (old.image_url !== row.image_url) await removeImage(supabase, old.image_url);
  } else {
    const { data: last } = await supabase
      .from("banners")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1);
    const { data, error } = await supabase
      .from("banners")
      .insert({ ...row, sort_order: (last?.[0]?.sort_order ?? 0) + 1 })
      .select("id")
      .single();
    if (error) return { ok: false, error: dbError(error) };
    id = data.id as string;
  }

  updateTag(TAGS.banners);
  return { ok: true, id };
}

export async function deleteBanner(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  const { data: old } = await supabase.from("banners").select("image_url").eq("id", id).maybeSingle();
  const { error } = await supabase.from("banners").delete().eq("id", id);
  if (error) return { ok: false, error: dbError(error) };
  await removeImage(supabase, old?.image_url);

  updateTag(TAGS.banners);
  return { ok: true };
}

export async function toggleBannerActive(id: string, value: boolean): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("banners").update({ is_active: value }).eq("id", id);
  if (error) return { ok: false, error: dbError(error) };
  updateTag(TAGS.banners);
  return { ok: true };
}

export async function moveBanner(id: string, direction: "up" | "down"): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  const { data: rows, error } = await supabase
    .from("banners")
    .select("id, sort_order")
    .order("sort_order")
    .order("created_at");
  if (error) return { ok: false, error: dbError(error) };

  const failed = await reorderRows(supabase, "banners", rows ?? [], id, direction);
  if (failed) return { ok: false, error: "Sıralama kaydedilemedi: " + failed };

  updateTag(TAGS.banners);
  return { ok: true };
}
