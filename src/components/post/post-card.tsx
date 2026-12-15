import Image from "next/image";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { formatDate } from "@/lib/format";
import type { PostSummary } from "@/lib/data";

export function PostCard({ post, sizes = "(max-width: 768px) 100vw, 33vw" }: { post: PostSummary; sizes?: string }) {
  return (
    <Link href={`/rehber/${post.slug}`} className="group block">
      <div className="relative aspect-[3/2] overflow-hidden bg-gradient-to-br from-graphite via-coal to-ink ring-1 ring-line transition group-hover:ring-gold/40">
        {post.cover_url ? (
          <Image
            src={post.cover_url}
            alt=""
            fill
            sizes={sizes}
            className="object-cover transition duration-700 group-hover:scale-105"
          />
        ) : (
          <BookOpen className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 text-gold/25" strokeWidth={0.8} />
        )}
      </div>
      <div className="mt-5">
        {post.published_at && (
          <time dateTime={post.published_at} className="text-[10px] uppercase tracking-[0.2em] text-mist">
            {formatDate(post.published_at)}
          </time>
        )}
        <h3 className="mt-2 font-serif text-2xl leading-snug text-ivory transition group-hover:text-gold-light">
          {post.title}
        </h3>
        {post.excerpt && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-mist">{post.excerpt}</p>}
        <span className="mt-4 inline-block text-[11px] uppercase tracking-[0.25em] text-gold opacity-80 transition group-hover:translate-x-1 group-hover:opacity-100">
          Devamını Oku →
        </span>
      </div>
    </Link>
  );
}
