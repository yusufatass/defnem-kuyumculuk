import { MEDIA_BUCKET } from "./product-input";

/** Yazı formunun server action'a gönderdiği veri */
export interface PostInput {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  cover_url: string | null;
  content: string;
  is_published: boolean;
}

/** Arama sonuçlarında görünen açıklama uzunluğu; özet alanında sayaç için */
export const EXCERPT_LIMIT = 160;

/** Markdown içindeki, media bucket'ımıza yüklenmiş görsel adresleri */
export function mediaUrlsInContent(content: string | null | undefined): string[] {
  if (!content) return [];
  const re = new RegExp(String.raw`https?://[^\s()]+/storage/v1/object/public/${MEDIA_BUCKET}/[^\s()]+`, "g");
  return [...new Set(content.match(re) ?? [])];
}
