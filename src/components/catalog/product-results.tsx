import Link from "next/link";
import { ProductCard } from "@/components/product/product-card";
import { Filters } from "./filters";
import { SortSelect } from "./sort-select";
import {
  applyFilters,
  effectivePrice,
  emptyFilters,
  facetCounts,
  filtersToQuery,
  hasActiveFilters,
  parseFilters,
  sortProducts,
} from "@/lib/catalog";
import type { Product } from "@/lib/types";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/**
 * Filtreli ve sıralı ürün listesi (kategori ve koleksiyon sayfaları).
 * searchParams okuduğu için sayfada <Suspense> içinde kullanılmalı; yükleme sırasında
 * <ProductResultsSkeleton /> gösterin.
 */
export async function ProductResults({
  products: productsPromise,
  basePath,
  searchParams,
  emptyText = "Burada henüz ürün yok. Yakında burada olacak.",
}: {
  products: Promise<Product[]>;
  basePath: string;
  searchParams: SearchParams;
  emptyText?: string;
}) {
  const [all, raw] = await Promise.all([productsPromise, searchParams]);

  if (all.length === 0) {
    return <p className="mt-16 border border-line py-16 text-center text-sm text-mist">{emptyText}</p>;
  }

  const filters = parseFilters(raw);
  const products = sortProducts(applyFilters(all, filters), filters.sort);
  const prices = all.map(effectivePrice).filter((p): p is number => p != null);
  const priceRange = prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : null;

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

export function ProductResultsSkeleton() {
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
