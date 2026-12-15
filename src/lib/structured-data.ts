import { absoluteUrl, FOUNDED_YEAR, SITE_NAME, SITE_URL } from "./site";
import { metalSummary, sortImages } from "./format";
import { effectivePrice } from "./catalog";
import type { Post, Product, SiteSettings, StockStatus } from "./types";

/** schema.org yapılandırılmış veri üreticileri. <JsonLd data={...} /> ile kullanılır. */

const CONTEXT = "https://schema.org";

const store = { "@type": "JewelryStore", name: SITE_NAME, url: SITE_URL };

/** Google Maps linkindeki mağaza konumu: ".../data=...!3d41.10!4d28.78..." ya da "@41.10,28.78" */
export function coordsFromMapUrl(url: string | null): { latitude: number; longitude: number } | null {
  if (!url) return null;
  const m = /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/.exec(url) ?? /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(url);
  if (!m) return null;
  const [latitude, longitude] = [Number(m[1]), Number(m[2])];
  return Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180 ? { latitude, longitude } : null;
}

/**
 * Serbest metin adresi schema.org PostalAddress'e çevirir. Türkiye'deki yaygın
 * "…, 34130 Fatih/İstanbul" sonu varsa posta kodu, ilçe ve il ayrılır; yoksa tamamı sokak adresidir.
 */
export function postalAddress(address: string) {
  const m = /^(.*?),?\s*(\d{5})\s+([^,/]+?)\s*\/\s*([^,/]+?)\s*$/.exec(address.trim());
  return {
    "@type": "PostalAddress",
    addressCountry: "TR",
    ...(m
      ? { streetAddress: m[1].replace(/,\s*$/, ""), postalCode: m[2], addressLocality: m[3], addressRegion: m[4] }
      : { streetAddress: address.trim() }),
  };
}

/** Anasayfa: mağaza bilgisi (yerel aramada adres, telefon, konum, Instagram) */
export function storeLd(settings: SiteSettings) {
  const geo = coordsFromMapUrl(settings.map_url);
  return {
    "@context": CONTEXT,
    ...store,
    "@id": `${SITE_URL}/#store`,
    ...(settings.phone && { telephone: settings.phone }),
    ...(settings.email && { email: settings.email }),
    ...(settings.address && { address: postalAddress(settings.address) }),
    ...(settings.map_url && { hasMap: settings.map_url }),
    ...(geo && { geo: { "@type": "GeoCoordinates", ...geo } }),
    ...(settings.instagram_url && { sameAs: [settings.instagram_url] }),
    currenciesAccepted: "TRY",
    foundingDate: String(FOUNDED_YEAR),
  };
}

/** Yol bilgisi: [{ name: "Anasayfa", path: "/" }, ...] */
export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

const availability: Record<StockStatus, string> = {
  stokta: "https://schema.org/InStock",
  siparise_ozel: "https://schema.org/MadeToOrder",
  tukendi: "https://schema.org/OutOfStock",
};

/**
 * Ürün. Fiyat (offers) yalnızca sitede fiyat gösteriliyorsa eklenir;
 * "Fiyat için sorunuz" ürünlerinde fiyat açığa çıkmaz.
 */
export function productLd(product: Product) {
  const url = absoluteUrl(`/urun/${product.slug}`);
  const price = effectivePrice(product);
  const images = sortImages(product.product_images).map((i) => i.url);

  return {
    "@context": CONTEXT,
    "@type": "Product",
    "@id": `${url}#product`,
    name: product.name,
    url,
    ...(product.sku && { sku: product.sku }),
    ...(images.length > 0 && { image: images }),
    description: product.description || `${product.name} · ${metalSummary(product)}`,
    material: metalSummary(product).split(" · ")[0],
    ...(product.gram != null && product.gram > 0 && { weight: { "@type": "QuantitativeValue", value: product.gram, unitCode: "GRM" } }),
    ...(price != null && {
      offers: {
        "@type": "Offer",
        url,
        price: price.toFixed(2),
        priceCurrency: "TRY",
        availability: availability[product.stock_status],
        itemCondition: "https://schema.org/NewCondition",
        seller: store,
      },
    }),
  };
}

/** Rehber yazısı */
export function articleLd(post: Post, description: string) {
  const url = absoluteUrl(`/rehber/${post.slug}`);
  return {
    "@context": CONTEXT,
    "@type": "BlogPosting",
    headline: post.title,
    description,
    url,
    mainEntityOfPage: url,
    inLanguage: "tr-TR",
    ...(post.cover_url && { image: [post.cover_url] }),
    ...(post.published_at && { datePublished: post.published_at }),
    ...((post.updated_at ?? post.published_at) && { dateModified: post.updated_at ?? post.published_at }),
    author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  };
}
