/** Banner formunun server action'a gönderdiği veri */
export interface BannerInput {
  id?: string;
  title: string;
  subtitle: string;
  image_url: string | null;
  link_url: string;
  is_active: boolean;
}

/**
 * Banner linkini doğrular ve sadeleştirir. Yalnızca site içi yol ("/kategori/pirlanta")
 * ya da http(s) adresi kabul edilir; "javascript:" gibi şemalar reddedilir.
 * @returns { url } (boşsa null) ya da { error }
 */
export function normalizeLink(raw: string): { url: string | null } | { error: string } {
  const v = raw.trim();
  if (!v) return { url: null };
  if (v.startsWith("/") && !v.startsWith("//")) return { url: v };
  try {
    const u = new URL(v);
    if (u.protocol === "http:" || u.protocol === "https:") return { url: u.toString() };
  } catch {
    /* aşağıdaki hata mesajına düşer */
  }
  return { error: "Link \"/\" ile başlayan bir site içi yol ya da https:// ile başlayan bir adres olmalı." };
}
