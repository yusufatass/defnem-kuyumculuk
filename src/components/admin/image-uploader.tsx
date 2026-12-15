"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ImagePlus, Loader2, Star, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { MEDIA_BUCKET } from "@/lib/admin/product-input";

export interface UploadedImage {
  url: string;
  alt: string;
}

interface Props {
  images: UploadedImage[];
  onChange: (images: UploadedImage[]) => void;
  folder: string; // örn. products/<uuid>
  /** En fazla görsel sayısı. 1 ise tek görsel modu: kapak/sıralama gizlenir. */
  max?: number;
}

const MAX_SIDE = 1800;
export const MAX_FILE_MB = 15;

/** Telefondan çekilen büyük fotoğrafları yüklemeden önce küçültüp WebP'ye çevirir. */
async function compress(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Görsel işlenemedi"))), "image/webp", 0.86),
  );
}

/** Görseli küçültüp WebP olarak media bucket'ına yükler, herkese açık adresini döndürür. */
export async function uploadImage(file: File, folder: string): Promise<string> {
  const blob = await compress(file);
  const path = `${folder}/${crypto.randomUUID()}.webp`;
  const supabase = createClient();
  const { error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(path, blob, { contentType: "image/webp", cacheControl: "31536000" });
  if (error) throw error;
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}

export function ImageUploader({ images, onChange, folder, max = Infinity }: Props) {
  const single = max === 1;
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  async function upload(files: FileList | File[]) {
    setError(null);
    const list = Array.from(files).filter((f) => f.type.startsWith("image/")).slice(0, Math.max(0, max - images.length - uploading));
    if (list.length === 0) return;
    const tooBig = list.find((f) => f.size > MAX_FILE_MB * 1024 * 1024);
    if (tooBig) return setError(`"${tooBig.name}" ${MAX_FILE_MB} MB'tan büyük.`);

    setUploading(list.length);

    const results = await Promise.all(
      list.map(async (file) => {
        try {
          return { url: await uploadImage(file, folder), alt: "" };
        } catch (e) {
          setError(`Yüklenemedi: ${(e as Error).message}`);
          return null;
        } finally {
          setUploading((n) => n - 1);
        }
      }),
    );

    onChange([...images, ...(results.filter(Boolean) as UploadedImage[])]);
  }

  const move = (from: number, to: number) => {
    if (to < 0 || to >= images.length) return;
    const next = [...images];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {images.map((img, i) => (
          <div key={img.url} className="group relative aspect-square overflow-hidden border border-line bg-graphite">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.url} alt="" className="h-full w-full object-cover" />
            {i === 0 && !single && (
              <span className="absolute left-2 top-2 bg-gold px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-ink">
                Kapak
              </span>
            )}
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-ink/85 px-1.5 py-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
              <div className={`flex ${single ? "invisible" : ""}`}>
                <IconBtn label="Sola taşı" onClick={() => move(i, i - 1)} disabled={i === 0}><ChevronLeft className="h-4 w-4" /></IconBtn>
                <IconBtn label="Sağa taşı" onClick={() => move(i, i + 1)} disabled={i === images.length - 1}><ChevronRight className="h-4 w-4" /></IconBtn>
                {i !== 0 && <IconBtn label="Kapak yap" onClick={() => move(i, 0)}><Star className="h-4 w-4" /></IconBtn>}
              </div>
              <IconBtn label="Kaldır" onClick={() => onChange(images.filter((_, j) => j !== i))} danger>
                <X className="h-4 w-4" />
              </IconBtn>
            </div>
          </div>
        ))}

        {Array.from({ length: uploading }).map((_, i) => (
          <div key={`up-${i}`} className="flex aspect-square items-center justify-center border border-line bg-graphite">
            <Loader2 className="h-6 w-6 animate-spin text-gold" />
          </div>
        ))}

        {uploading + images.length < max && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); upload(e.dataTransfer.files); }}
          className={`flex aspect-square flex-col items-center justify-center gap-2 border border-dashed text-xs transition ${
            dragOver ? "border-gold bg-gold/10 text-gold" : "border-line text-mist hover:border-gold/60 hover:text-gold"
          }`}
        >
          <ImagePlus className="h-6 w-6" strokeWidth={1.4} />
          Görsel ekle
          <span className="text-[10px] text-mist/70">veya sürükle bırak</span>
        </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={!single}
        hidden
        onChange={(e) => { if (e.target.files) upload(e.target.files); e.target.value = ""; }}
      />
      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
      <p className="mt-3 text-xs text-mist">
        {!single && "İlk görsel kapak olarak kullanılır. "}Görseller otomatik küçültülüp WebP&apos;ye çevrilir.
      </p>
    </div>
  );
}

function IconBtn({ children, label, onClick, disabled, danger }: {
  children: React.ReactNode; label: string; onClick: () => void; disabled?: boolean; danger?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={`p-1 transition disabled:opacity-25 ${danger ? "text-red-400 hover:text-red-300" : "text-ivory/80 hover:text-gold"}`}
    >
      {children}
    </button>
  );
}
