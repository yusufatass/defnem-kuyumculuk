import Link from "next/link";
import { ChevronLeft } from "lucide-react";

interface Props {
  title: string;
  description?: string;
  back?: string;
  action?: React.ReactNode;
}

export function PageHeader({ title, description, back, action }: Props) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {back && (
          <Link href={back} className="mb-2 inline-flex items-center gap-1 text-xs text-mist hover:text-gold">
            <ChevronLeft className="h-3.5 w-3.5" /> Geri
          </Link>
        )}
        <h1 className="font-serif text-4xl font-light">{title}</h1>
        {description && <p className="mt-1 text-sm text-mist">{description}</p>}
      </div>
      {action}
    </div>
  );
}
