import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ProductResults, ProductResultsSkeleton } from "@/components/catalog/product-results";
import { getCollectionBySlug, getCollectionProducts, getCollectionSlugs } from "@/lib/data";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbLd } from "@/lib/structured-data";
import { OG_DEFAULTS } from "@/lib/site";

/** Cache Components en az bir parametre ister; hiç koleksiyon yoksa 404'e düşen bir yer tutucu döner. */
export async function generateStaticParams() {
  const slugs = await getCollectionSlugs();
  return (slugs.length ? slugs : ["__koleksiyon__"]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/koleksiyonlar/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) return { title: "Koleksiyon bulunamadı" };
  const description = collection.description ?? `${collection.name} koleksiyonu · Defne Kuyumculuk`;
  const path = `/koleksiyonlar/${collection.slug}`;
  return {
    title: collection.name,
    description,
    alternates: { canonical: path },
    openGraph: {
      ...OG_DEFAULTS,
      title: collection.name,
      description,
      url: path,
      ...(collection.cover_url && { images: [collection.cover_url] }),
    },
  };
}

export default async function CollectionPage({ params, searchParams }: PageProps<"/koleksiyonlar/[slug]">) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) notFound();

  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: "Anasayfa", path: "/" },
          { name: "Koleksiyonlar", path: "/koleksiyonlar" },
          { name: collection.name, path: `/koleksiyonlar/${collection.slug}` },
        ])}
      />
      <section className="relative isolate overflow-hidden border-b border-line">
        {collection.cover_url && (
          <>
            <Image src={collection.cover_url} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-45" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/60 to-ink/30" />
          </>
        )}
        {!collection.cover_url && (
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_60%_at_50%_30%,rgba(201,164,92,0.14),transparent_70%)]" />
        )}

        <div className="container-luxe py-10 lg:py-14">
          <nav aria-label="Sayfa konumu" className="text-xs text-mist">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li><Link href="/" className="hover:text-gold">Anasayfa</Link></li>
              <li className="flex items-center gap-1.5">
                <ChevronRight className="h-3 w-3" />
                <Link href="/koleksiyonlar" className="hover:text-gold">Koleksiyonlar</Link>
              </li>
              <li className="flex items-center gap-1.5">
                <ChevronRight className="h-3 w-3" />
                <span aria-current="page" className="text-ivory/80">{collection.name}</span>
              </li>
            </ol>
          </nav>

          <header className={`text-center ${collection.cover_url ? "py-20 sm:py-28" : "py-12"}`}>
            <p className="eyebrow">Koleksiyon</p>
            <h1 className="heading mt-3 text-5xl sm:text-6xl">{collection.name}</h1>
            <div className="gold-rule mx-auto mt-6" />
            {collection.description && (
              <p className="mx-auto mt-6 max-w-2xl text-sm leading-relaxed text-ivory/80">{collection.description}</p>
            )}
          </header>
        </div>
      </section>

      <div className="container-luxe pb-20">
        <Suspense fallback={<ProductResultsSkeleton />}>
          <ProductResults
            products={getCollectionProducts(collection.id)}
            basePath={`/koleksiyonlar/${collection.slug}`}
            searchParams={searchParams}
            emptyText="Bu koleksiyona henüz ürün eklenmedi."
          />
        </Suspense>
      </div>
    </>
  );
}
