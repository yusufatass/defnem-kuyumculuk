"use client";

import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { signIn, type SignInState } from "../../auth-actions";

const queryErrors: Record<string, string> = {
  yetki: "Bu hesabın yönetici yetkisi yok.",
  env: "Supabase bağlantısı yok. .env.local dosyasını doldurup sunucuyu yeniden başlat.",
};

export function LoginForm() {
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, {});
  const hata = useSearchParams().get("hata");
  const error = state.error ?? (hata ? queryErrors[hata] : undefined);

  return (
    <form action={action} className="admin-card space-y-5">
      <div>
        <label htmlFor="email" className="admin-label">E-posta</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="admin-input" />
      </div>
      <div>
        <label htmlFor="password" className="admin-label">Şifre</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="admin-input" />
      </div>
      {error && <p className="border border-red-900/60 bg-red-950/30 px-3 py-2 text-sm text-red-300">{error}</p>}
      <button type="submit" disabled={pending} className="admin-btn w-full">
        {pending ? "Giriş yapılıyor…" : "Giriş Yap"}
      </button>
    </form>
  );
}
