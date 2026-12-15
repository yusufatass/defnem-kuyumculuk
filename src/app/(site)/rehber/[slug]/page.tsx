import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { PostCard } from "@/components/post/post-card";
import { getPostBySlug, getPostSlugs, getPosts, getSettings } from "@/lib/data";
import { formatDate, readingMinutes, whatsappLink } from "@/lib/format";
import { Markdown, plainText } from "@/lib/markdown";
import { JsonLd } from "@/components/seo/json-ld";
import { articleLd, breadcrumbLd } from "@/lib/structured-data";
import { OG_DEFAULTS } from "@/lib/site";
import type { Post } from "@/lib/types";

const describe = (post: Post) => post.excerpt || plainText(post.content ?? "").slice(0, 160);

/** Cache Components en az bir parametre ister; hiç yazı yoksa 404'e düşen bir yer tutucu döner. */
export async function generateStaticParams() {
  const slugs = await getPostSlugs();
  return (slugs.length ? slugs : ["__yazi__"]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/rehber/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Yazı bulunamadı" };
  const description = describe(post);
  const path = `/rehber/${post.slug}`;
  return {
    title: post.title,
    description,
    alternates: { canonical: path },
    openGraph: {
      ...OG_DEFAULTS,
      type: "article",
      title: post.title,
      description,
      url: path,
      ...(post.published_at && { publishedTime: post.published_at }),
      ...(post.cover_url && { images: [post.cover_url] }),
    },
  };
}

export default async function PostPage({ params }: PageProps<"/rehber/[slug]">) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const [all, settings] = await Promise.all([getPosts(), getSettings()]);
  const others = all.filter((p) => p.id !== post.id).slice(0, 3);
  const content = post.content ?? "";

  return (
    <>
      <JsonLd
        data={[
          articleLd(post, describe(post)),
          breadcrumbLd([
            { name: "Anasayfa", path: "/" },
            { name: "Rehber", path: "/rehber" },
            { name: post.title, path: `/rehber/${post.slug}` },
          ]),
        ]}
      />
      <article className="container-luxe py-10 lg:py-14">
        <nav aria-label="Sayfa konumu" className="text-xs text-mist">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link href="/" className="hover:text-gold">Anasayfa</Link></li>
            <li className="flex items-center gap-1.5">
              <ChevronRight className="h-3 w-3" />
              <Link href="/rehber" className="hover:text-gold">Rehber</Link>
            </li>
            <li className="flex items-center gap-1.5">
              <ChevronRight className="h-3 w-3" />
              <span aria-current="page" className="line-clamp-1 text-ivory/80">{post.title}</span>
            </li>
          </ol>
        </nav>

        <header className="mx-auto mt-10 max-w-3xl text-center">
          <p className="eyebrow">Rehber</p>
          <h1 className="heading mt-4 text-4xl leading-tight sm:text-6xl">{post.title}</h1>
          <p className="mt-6 text-xs uppercase tracking-[0.2em] text-mist">
            {post.published_at && <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>}
            {post.published_at && " · "}
            {readingMinutes(plainText(content))} dk okuma
          </p>
          <div className="gold-rule mx-auto mt-8" />
        </header>

        {post.cover_url && (
          <div className="relative mx-auto mt-12 aspect-[16/9] max-w-5xl overflow-hidden ring-1 ring-line">
            <Image src={post.cover_url} alt="" fill priority sizes="(max-width: 1024px) 100vw, 1024px" className="object-cover" />
          </div>
        )}

        {post.excerpt && (
          <p className="mx-auto mt-12 max-w-2xl font-serif text-2xl leading-relaxed text-ivory">{post.excerpt}</p>
        )}

        <Markdown source={content} className="mx-auto mt-10 max-w-2xl" />

        {/* İletişim çağrısı */}
        <aside className="mx-auto mt-16 max-w-2xl border border-gold/30 bg-coal/60 p-8 text-center">
          <p className="eyebrow">Sorunuz mu var?</p>
          <p className="heading mt-3 text-3xl">Size en uygun parçayı birlikte seçelim</p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            {settings.whatsapp && (
              <a href={whatsappLink(settings.whatsapp)} target="_blank" rel="noopener" className="btn-gold">
                WhatsApp&apos;tan Yazın
              </a>
            )}
            <Link href="/kategori/pirlanta" className="btn-ghost">Modelleri İncele</Link>
          </div>
        </aside>
      </article>

      {others.length > 0 && (
        <section className="border-t border-line bg-coal/50 py-20">
          <div className="container-luxe">
            <div className="text-center">
              <p className="eyebrow">Rehber</p>
              <h2 className="heading mt-3 text-4xl">Diğer Yazılar</h2>
              <div className="gold-rule mx-auto mt-5" />
            </div>
            <div className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
