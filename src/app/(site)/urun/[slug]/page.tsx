import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Phone } from "lucide-react";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductCard } from "@/components/product/product-card";
import { Price } from "@/components/product/price";
import {
  getCategoryTree,
  getProductBySlug,
  getProductSlugs,
  getRelatedProducts,
  getSettings,
} from "@/lib/data";
import {
  colorLabel,
  metalLabel,
  metalSummary,
  sortImages,
  stockLabels,
  whatsappLink,
} from "@/lib/format";
import type { Category, Product, ProductStone, StockStatus } from "@/lib/types";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbLd, productLd } from "@/lib/structured-data";
import { OG_DEFAULTS } from "@/lib/site";

/** Cache Components en az bir parametre ister; hiç ürün yoksa 404'e düşen bir yer tutucu döner. */
const PLACEHOLDER_SLUG = "__urun__";

export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  return (slugs.length ? slugs : [PLACEHOLDER_SLUG]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/urun/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Ürün bulunamadı" };

  const description = product.description?.slice(0, 160) || `${product.name} · ${metalSummary(product)}`;
  const cover = sortImages(product.product_images)[0];
  return {
    title: product.name,
    description,
    alternates: { canonical: `/urun/${product.slug}` },
    openGraph: {
      ...OG_DEFAULTS,
      title: product.name,
      description,
      url: `/urun/${product.slug}`,
      ...(cover && { images: [{ url: cover.url, alt: cover.alt ?? product.name }] }),
    },
  };
}

export default async function ProductPage({ params }: PageProps<"/urun/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [categories, settings, related] = await Promise.all([
    getCategoryTree(),
    getSettings(),
    getRelatedProducts(product.category_id, product.id, 4),
  ]);

  const trail = categoryTrail(categories, product.category_id);
  const images = sortImages(product.product_images);
  const stones = product.product_stones ?? [];

  return (
    <>
      <JsonLd
        data={[
          productLd(product),
          breadcrumbLd([
            { name: "Anasayfa", path: "/" },
            ...trail.map((c) => ({ name: c.name, path: `/kategori/${c.slug}` })),
            { name: product.name, path: `/urun/${product.slug}` },
          ]),
        ]}
      />
      <div className="container-luxe py-10 lg:py-14">
        <Breadcrumb trail={trail} current={product.name} />

        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <ProductGallery images={images} name={product.name} />

          <div className="lg:pt-2">
            {product.is_new && <Tag>Yeni</Tag>}

            <h1 className="heading mt-3 text-4xl leading-tight sm:text-5xl">{product.name}</h1>
            {product.sku && (
              <p className="mt-3 text-xs uppercase tracking-[0.2em] text-mist">
                Ürün Kodu: <span className="text-ivory">{product.sku}</span>
              </p>
            )}

            <div className="gold-rule my-7" />

            <Price product={product} size="lg" />
            <StockBadge status={product.stock_status} />

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {settings.whatsapp && (
                <a
                  href={whatsappLink(settings.whatsapp, product)}
                  target="_blank"
                  rel="noopener"
                  className="btn-gold flex-1"
                >
                  WhatsApp&apos;tan Sor
                </a>
              )}
              {settings.phone && (
                <a href={`tel:${settings.phone.replace(/\s|\(|\)/g, "")}`} className="btn-ghost flex-1">
                  <Phone className="h-4 w-4" strokeWidth={1.5} />
                  Hemen Ara
                </a>
              )}
            </div>

            <Specs product={product} />

            {product.sizes && product.sizes.length > 0 && (
              <div className="mt-8">
                <h2 className="eyebrow">Mevcut Ölçüler</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <li key={s} className="min-w-11 border border-line px-3 py-2 text-center text-sm text-ivory">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {product.description && (
              <div className="mt-8">
                <h2 className="eyebrow">Ürün Açıklaması</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-mist">{product.description}</p>
              </div>
            )}
          </div>
        </div>

        {stones.length > 0 && <StoneTable stones={stones} />}
      </div>

      {related.length > 0 && (
        <section className="border-t border-line bg-coal/50 py-20">
          <div className="container-luxe">
            <div className="text-center">
              <p className="eyebrow">Aynı Kategoriden</p>
              <h2 className="heading mt-3 text-4xl">Benzer Ürünler</h2>
              <div className="gold-rule mx-auto mt-5" />
            </div>
            <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

/** Ürünün kategorisi ve (varsa) üst kategorisi, kökten başlayarak */
function categoryTrail(tree: Awaited<ReturnType<typeof getCategoryTree>>, categoryId: string | null): Category[] {
  if (!categoryId) return [];
  for (const root of tree) {
    if (root.id === categoryId) return [root];
    const child = root.children.find((c) => c.id === categoryId);
    if (child) return [root, child];
  }
  return [];
}

function Breadcrumb({ trail, current }: { trail: Category[]; current: string }) {
  return (
    <nav aria-label="Sayfa konumu" className="text-xs text-mist">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link href="/" className="hover:text-gold">Anasayfa</Link>
        </li>
        {trail.map((c) => (
          <li key={c.id} className="flex items-center gap-1.5">
            <ChevronRight className="h-3 w-3" />
            <Link href={`/kategori/${c.slug}`} className="hover:text-gold">{c.name}</Link>
          </li>
        ))}
        <li className="flex items-center gap-1.5">
          <ChevronRight className="h-3 w-3" />
          <span aria-current="page" className="text-ivory/80">{current}</span>
        </li>
      </ol>
    </nav>
  );
}

const stockDot: Record<StockStatus, string> = {
  stokta: "bg-emerald-400",
  siparise_ozel: "bg-gold",
  tukendi: "bg-red-400",
};

function StockBadge({ status }: { status: StockStatus }) {
  return (
    <p className="mt-4 flex items-center gap-2 text-sm text-ivory/90">
      <span className={`h-2 w-2 rounded-full ${stockDot[status]}`} aria-hidden />
      {stockLabels[status]}
      {status === "siparise_ozel" && <span className="text-mist">· Size özel üretilir</span>}
    </p>
  );
}

function Specs({ product }: { product: Product }) {
  const rows = [
    ["Metal", metalLabel(product.metal)],
    ["Ayar", product.ayar ? `${product.ayar} Ayar` : null],
    ["Renk", product.color ? colorLabel(product.color) : null],
    ["Ağırlık", product.gram ? `${product.gram.toLocaleString("tr-TR")} gr` : null],
  ].filter((r): r is [string, string] => r[1] != null);

  return (
    <dl className="mt-10 grid grid-cols-2 border-t border-line sm:grid-cols-4">
      {rows.map(([label, value]) => (
        <div key={label} className="border-b border-line py-4 pr-4">
          <dt className="text-[10px] uppercase tracking-[0.2em] text-mist">{label}</dt>
          <dd className="mt-1 font-serif text-xl text-ivory">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function StoneTable({ stones }: { stones: ProductStone[] }) {
  const dash = (v: string | number | null) => (v == null || v === "" ? "—" : v);
  const carat = (v: number | null) =>
    v == null ? "—" : `${v.toLocaleString("tr-TR", { maximumFractionDigits: 3 })} ct`;

  return (
    <section className="mt-16">
      <h2 className="eyebrow">Taş Bilgileri</h2>
      <div className="mt-4 overflow-x-auto border border-line">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="bg-coal text-[10px] uppercase tracking-[0.2em] text-mist">
            <tr>
              {["Taş", "Adet", "Karat", "Renk", "Berraklık", "Kesim"].map((h) => (
                <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {stones.map((s) => (
              <tr key={s.id} className="text-ivory/90">
                <th scope="row" className="px-4 py-3 font-medium text-ivory">{s.stone_type}</th>
                <td className="px-4 py-3">{dash(s.count)}</td>
                <td className="px-4 py-3">{carat(s.carat)}</td>
                <td className="px-4 py-3">{dash(s.color)}</td>
                <td className="px-4 py-3">{dash(s.clarity)}</td>
                <td className="px-4 py-3">{dash(s.shape)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block border border-gold/50 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold">
      {children}
    </span>
  );
}
