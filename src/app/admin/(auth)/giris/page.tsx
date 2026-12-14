import type { Metadata } from "next";
import { Suspense } from "react";
import { LaurelMark } from "@/components/ui/logo";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Yönetici Girişi", robots: { index: false } };

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_50%_50%_at_50%_40%,rgba(201,164,92,0.10),transparent_70%)] px-5">
      <div className="w-full max-w-sm">
        <div className="mb-10 flex flex-col items-center text-center">
          <LaurelMark className="h-12 w-12 text-gold" />
          <p className="mt-4 font-serif text-3xl tracking-[0.18em]">DEFNEM</p>
          <p className="eyebrow mt-2">Yönetim Paneli</p>
        </div>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
