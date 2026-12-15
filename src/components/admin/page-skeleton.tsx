/**
 * Admin sayfaları arası geçişte, içerik gelene kadar görünen iskelet.
 * Kenar çubuğu layout'ta kaldığı için yalnızca içerik alanını kaplar.
 */
export function AdminPageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Yükleniyor">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div className="space-y-3">
          <div className="h-3 w-16 animate-pulse bg-graphite" />
          <div className="h-9 w-56 animate-pulse bg-graphite" />
        </div>
        <div className="h-10 w-36 animate-pulse bg-graphite" />
      </div>
      <div className="space-y-px border border-line">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex items-center gap-4 bg-coal/60 px-4 py-4">
            <div className="h-10 w-10 shrink-0 animate-pulse bg-graphite" />
            <div className="h-3 animate-pulse bg-graphite" style={{ width: `${30 + ((i * 17) % 40)}%` }} />
          </div>
        ))}
      </div>
    </div>
  );
}
