import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ProductResults, ProductResultsSkeleton } from "@/components/catalog/product-results";
import { getCategoryProducts, getCategoryTree } from "@/lib/data";
import type { Category, CategoryWithChildren } from "@/lib/types";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbLd } from "@/lib/structured-data";
import { OG_DEFAULTS } from "@/lib/site";


export async function generateStaticParams() {
  const tree = await getCategoryTree();
  const slugs = tree.flatMap((root) => [root, ...root.children]).map((c) => c.slug);
  // Cache Components en az bir parametre ister; hiç kategori yoksa 404'e düşen bir yer tutucu
  return (slugs.length ? slugs : ["__kategori__"]).map((slug) => ({ slug }));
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
  const description = found.category.description ?? `${name} modelleri ve fiyatları · Defne Kuyumculuk`;
  const path = `/kategori/${found.category.slug}`;
  return {
    title: name,
    description,
    // ?ayar=14 gibi filtreli adresler aynı sayfanın kopyası sayılmasın
    alternates: { canonical: path },
    openGraph: {
      ...OG_DEFAULTS,
      title: name,
      description,
      url: path,
      ...(found.category.image_url && { images: [found.category.image_url] }),
    },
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
      <JsonLd
        data={breadcrumbLd([
          { name: "Anasayfa", path: "/" },
          ...(parent ? [{ name: parent.name, path: `/kategori/${parent.slug}` }] : []),
          { name: category.name, path: basePath },
        ])}
      />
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

      <Suspense fallback={<ProductResultsSkeleton />}>
        <ProductResults
          products={getCategoryProducts(ids)}
          basePath={basePath}
          searchParams={searchParams}
          emptyText="Bu kategoride henüz ürün yok. Yakında burada olacak."
        />
      </Suspense>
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
