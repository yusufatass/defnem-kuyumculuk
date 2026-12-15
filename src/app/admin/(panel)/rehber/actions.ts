"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { TAGS } from "@/lib/data";
import { slugify } from "@/lib/slug";
import { dbError } from "@/lib/admin/db-error";
import type { AdminSupabase } from "@/lib/admin/reorder";
import { MEDIA_BUCKET, storagePathFromUrl, type ActionResult } from "@/lib/admin/product-input";
import { mediaUrlsInContent, type PostInput } from "@/lib/admin/post-input";

const friendlyError = (error: { code?: string; message: string }) =>
  dbError(error, { slug: "Bu URL (slug) başka bir yazıda kullanılıyor." });

async function removeImages(supabase: AdminSupabase, urls: (string | null | undefined)[]) {
  const paths = urls.map((u) => (u ? storagePathFromUrl(u) : null)).filter(Boolean) as string[];
  if (paths.length) await supabase.storage.from(MEDIA_BUCKET).remove(paths);
}

export async function savePost(input: PostInput): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  const title = input.title.trim();
  if (!title) return { ok: false, error: "Başlık zorunlu." };
  const slug = slugify(input.slug || title);
  if (!slug) return { ok: false, error: "Geçerli bir URL (slug) oluşturulamadı." };
  if (input.is_published && !input.content.trim()) {
    return { ok: false, error: "İçeriği boş bir yazı yayına alınamaz." };
  }

  const row = {
    title,
    slug,
    excerpt: input.excerpt.trim() || null,
    cover_url: input.cover_url || null,
    content: input.content.trim() || null,
    is_published: input.is_published,
  };

  let id = input.id;

  if (id) {
    const { data: old } = await supabase
      .from("posts")
      .select("cover_url, content, published_at")
      .eq("id", id)
      .maybeSingle();
    if (!old) return { ok: false, error: "Yazı bulunamadı." };

    // İlk kez yayına alınıyorsa yayın tarihini şimdi olarak işaretle
    const published_at = row.is_published && !old.published_at ? new Date().toISOString() : old.published_at;
    const { error } = await supabase.from("posts").update({ ...row, published_at }).eq("id", id);
    if (error) return { ok: false, error: friendlyError(error) };

    // Kapaktan ya da içerikten çıkarılan görselleri depodan sil
    const keep = new Set([row.cover_url, ...mediaUrlsInContent(row.content)]);
    const removed = [old.cover_url, ...mediaUrlsInContent(old.content)].filter((u) => u && !keep.has(u));
    await removeImages(supabase, removed);
  } else {
    const { data, error } = await supabase
      .from("posts")
      .insert({ ...row, published_at: row.is_published ? new Date().toISOString() : null })
      .select("id")
      .single();
    if (error) return { ok: false, error: friendlyError(error) };
    id = data.id as string;
  }

  updateTag(TAGS.posts);
  return { ok: true, id };
}

export async function deletePost(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  const { data: old } = await supabase.from("posts").select("cover_url, content").eq("id", id).maybeSingle();
  const { error } = await supabase.from("posts").delete().eq("id", id);
  if (error) return { ok: false, error: friendlyError(error) };
  await removeImages(supabase, [old?.cover_url, ...mediaUrlsInContent(old?.content)]);

  updateTag(TAGS.posts);
  return { ok: true };
}

export async function togglePostPublished(id: string, value: boolean): Promise<ActionResult> {
  const { supabase } = await requireAdmin();

  const { data: old } = await supabase.from("posts").select("content, published_at").eq("id", id).maybeSingle();
  if (!old) return { ok: false, error: "Yazı bulunamadı." };
  if (value && !old.content?.trim()) return { ok: false, error: "İçeriği boş bir yazı yayına alınamaz." };

  const { error } = await supabase
    .from("posts")
    .update({
      is_published: value,
      ...(value && !old.published_at ? { published_at: new Date().toISOString() } : {}),
    })
    .eq("id", id);
  if (error) return { ok: false, error: friendlyError(error) };

  updateTag(TAGS.posts);
  return { ok: true };
}
