/**
 * Sitenin tam adresi (sitemap, kanonik link, Open Graph ve JSON-LD için).
 *
 * Sıra: NEXT_PUBLIC_SITE_URL (alan adı alınınca Vercel'de doldurun)
 *     → Vercel'in otomatik verdiği üretim adresi
 *     → yerel geliştirme adresi
 */
function resolveSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const SITE_URL = resolveSiteUrl();
export const SITE_NAME = "Defne Kuyumculuk";
/** Faaliyete başlama yılı (Hakkımızda sayfası ve Google'daki mağaza bilgisi) */
export const FOUNDED_YEAR = 2000;

/** "/urun/x" → "https://alan-adi.com/urun/x" */
export const absoluteUrl = (path = "/") => new URL(path, SITE_URL).toString();

/**
 * Open Graph ortak alanları. Alt sayfada `openGraph` verilince üstteki tamamen değiştiği için
 * her sayfada bunu yayın: openGraph: { ...OG_DEFAULTS, title, images }
 */
export const OG_DEFAULTS = { siteName: SITE_NAME, locale: "tr_TR", type: "website" } as const;
