import Link from "next/link";

/** Defne (laurel) dalından ilham alan amblem + yazı logosu. Gerçek logo gelince değiştir. */
export function LaurelMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden>
      <path d="M16 29C16 20 16 12 16 4" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      {[0, 1, 2, 3].map((i) => {
        const y = 24 - i * 5.5;
        return (
          <g key={i}>
            <path d={`M16 ${y}c-3.6-.4-6-2.6-6.4-5.6 3.2.2 5.8 2.2 6.4 5.6Z`} fill="currentColor" opacity={0.9 - i * 0.12} />
            <path d={`M16 ${y}c3.6-.4 6-2.6 6.4-5.6-3.2.2-5.8 2.2-6.4 5.6Z`} fill="currentColor" opacity={0.9 - i * 0.12} />
          </g>
        );
      })}
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-3" aria-label="Defnem Kuyumculuk anasayfa">
      <LaurelMark className="h-8 w-8 text-gold transition group-hover:text-gold-light" />
      <span className="flex flex-col leading-none">
        <span className="font-serif text-2xl font-medium tracking-[0.18em] text-ivory">DEFNEM</span>
        <span className="mt-1 text-[9px] font-medium uppercase tracking-[0.45em] text-gold">Kuyumculuk</span>
      </span>
    </Link>
  );
}
