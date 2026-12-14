import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import { Filters } from "@/components/catalog/filters";
import { SortSelect } from "@/components/catalog/sort-select";
import { getCategoryProducts, getCategoryTree } from "@/lib/data";
import {
  applyFilters,
  effectivePrice,
  facetCounts,
  filtersToQuery,
  hasActiveFilters,
  parseFilters,
  sortProducts,
  emptyFilters,
} from "@/lib/catalog";
import type { Category, CategoryWithChildren } from "@/lib/types";

export async function generateStaticParams() {
  const tree = await getCategoryTree();
  return tree.flatMap((root) => [root, ...root.children]).map((c) => ({ slug: c.slug }));
}

/** Slug'a göre kategori, üst kategorisi ve listelenecek kategori id'leri */
async function resolveCategory(slug: string) {
  const tree = await getCategoryTree();
  for (const root of tree) {
    if (root.slug === slug) {
      return { category: root, parent: null, siblings: [], children: root.children, ids: [root.id, ...root.children.map((c) => c.id)] };
    }
    const child = root.children.find((c) => c.slug === slug);
    if (child) {
      return { category: child, parent: root as CategoryWithChildren, siblings: root.children, children: [], ids: [child.id] };
    }
  }
  return null;
}

export async function generateMetadata({ params }: PageProps<"/kategori/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const found = await resolveCategory(slug);
  if (!found) return { title: "Kategori bulunamadı" };

  const name = found.parent ? `${found.parent.name} ${found.category.name}` : found.category.name;
  return {
    title: name,
    description: found.category.description ?? `${name} modelleri ve fiyatları · Defnem Kuyumculuk`,
  };
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/kategori/[slug]">) {
  const { slug } = await params;
  const found = await resolveCategory(slug);
  if (!found) notFound();

  const { category, parent, siblings, children, ids } = found;
  const basePath = `/kategori/${category.slug}`;
  // Alt kategoride kardeşleri, üst kategoride çocukları göster
  const chips: Category[] = parent ? siblings : children;
  const chipsAll = parent ?? category;

  return (
    <div className="container-luxe py-10 lg:py-14">
      <nav aria-label="Sayfa konumu" className="text-xs text-mist">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href="/" className="hover:text-gold">Anasayfa</Link></li>
          {parent && (
            <li className="flex items-center gap-1.5">
              <ChevronRight className="h-3 w-3" />
              <Link href={`/kategori/${parent.slug}`} className="hover:text-gold">{parent.name}</Link>
            </li>
          )}
          <li className="flex items-center gap-1.5">
            <ChevronRight className="h-3 w-3" />
            <span aria-current="page" className="text-ivory/80">{category.name}</span>
          </li>
        </ol>
      </nav>

      <header className="mt-8 text-center">
        {parent && <p className="eyebrow">{parent.name}</p>}
        <h1 className="heading mt-3 text-5xl sm:text-6xl">{category.name}</h1>
        <div className="gold-rule mx-auto mt-6" />
        {category.description && (
          <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-mist">{category.description}</p>
        )}
      </header>

      {chips.length > 0 && (
        <ul className="mt-10 flex flex-wrap justify-center gap-2">
          <li><Chip href={`/kategori/${chipsAll.slug}`} active={!parent}>Tümü</Chip></li>
          {chips.map((c) => (
            <li key={c.id}>
              <Chip href={`/kategori/${c.slug}`} active={c.id === category.id}>{c.name}</Chip>
            </li>
          ))}
        </ul>
      )}

      <Suspense fallback={<ResultsSkeleton />}>
        <Results ids={ids} basePath={basePath} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Results({
  ids,
  basePath,
  searchParams,
}: {
  ids: string[];
  basePath: string;
  searchParams: PageProps<"/kategori/[slug]">["searchParams"];
}) {
  const [all, raw] = await Promise.all([getCategoryProducts(ids), searchParams]);
  const filters = parseFilters(raw);
  const products = sortProducts(applyFilters(all, filters), filters.sort);

  const prices = all.map(effectivePrice).filter((p): p is number => p != null);
  const priceRange = prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : null;

  if (all.length === 0) {
    return (
      <p className="mt-16 border border-line py-16 text-center text-sm text-mist">
        Bu kategoride henüz ürün yok. Yakında burada olacak.
      </p>
    );
  }

  return (
    <div className="mt-12 grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-12">
      <aside>
        <Filters basePath={basePath} filters={filters} facets={facetCounts(all)} priceRange={priceRange} />
      </aside>

      <section aria-label="Ürünler">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
          <p className="text-sm text-mist" aria-live="polite">
            <span className="text-ivory">{products.length}</span> ürün
          </p>
          <SortSelect basePath={basePath} filters={filters} />
        </div>

        {products.length > 0 ? (
          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="mt-10 border border-line py-16 text-center">
            <p className="text-sm text-mist">Bu filtrelere uygun ürün bulunamadı.</p>
            {hasActiveFilters(filters) && (
              <Link
                href={basePath + filtersToQuery({ ...emptyFilters, sort: filters.sort })}
                scroll={false}
                className="btn-ghost mt-6"
              >
                Filtreleri temizle
              </Link>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-block border px-4 py-2 text-xs uppercase tracking-[0.18em] transition ${
        active ? "border-gold bg-gold/10 text-gold" : "border-line text-ivory/80 hover:border-gold/60 hover:text-gold"
      }`}
    >
      {children}
    </Link>
  );
}

function ResultsSkeleton() {
  return (
    <div className="mt-12 grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-12" aria-hidden>
      <div className="hidden space-y-3 lg:block">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-4 animate-pulse bg-graphite" style={{ width: `${60 + (i % 3) * 15}%` }} />
        ))}
      </div>
      <div>
        <div className="h-9 border-b border-line" />
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i}>
              <div className="aspect-square animate-pulse bg-graphite" />
              <div className="mx-auto mt-4 h-3 w-2/3 animate-pulse bg-graphite" />
              <div className="mx-auto mt-2 h-3 w-1/3 animate-pulse bg-graphite" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
