import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PostCard } from "@/components/post/post-card";
import { getPosts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Rehber",
  description: "Pırlanta seçimi, altın ayarları, yüzük ölçüsü ve mücevher bakımı üzerine rehber yazıları.",
  alternates: { canonical: "/rehber" },
};

export default async function GuidePage() {
  const posts = await getPosts();

  return (
    <div className="container-luxe py-10 lg:py-14">
      <nav aria-label="Sayfa konumu" className="text-xs text-mist">
        <ol className="flex items-center gap-1.5">
          <li><Link href="/" className="hover:text-gold">Anasayfa</Link></li>
          <li className="flex items-center gap-1.5">
            <ChevronRight className="h-3 w-3" />
            <span aria-current="page" className="text-ivory/80">Rehber</span>
          </li>
        </ol>
      </nav>

      <header className="mt-8 text-center">
        <p className="eyebrow">Mücevher Rehberi</p>
        <h1 className="heading mt-3 text-5xl sm:text-6xl">Rehber</h1>
        <div className="gold-rule mx-auto mt-6" />
        <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-mist">
          Doğru parçayı seçmeniz için bilmeniz gerekenler: pırlantanın dili, altının ayarı, yüzüğün ölçüsü.
        </p>
      </header>

      {posts.length > 0 ? (
        <div className="mt-14 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      ) : (
        <div className="mt-14 border border-line py-20 text-center">
          <p className="heading text-3xl">Yakında</p>
          <p className="mt-3 text-sm text-mist">İlk rehber yazılarımız hazırlanıyor.</p>
        </div>
      )}
    </div>
  );
}
