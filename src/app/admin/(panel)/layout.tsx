import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin/auth";
import { AdminSidebar } from "@/components/admin/sidebar";

export const metadata: Metadata = {
  title: { default: "Panel", template: "%s · Defnem Panel" },
  robots: { index: false },
};

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

async function AdminShell({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();

  return (
    <div className="flex min-h-screen">
      <AdminSidebar email={user.email ?? ""} />
      <main className="min-w-0 flex-1 px-5 py-8 sm:px-10">{children}</main>
    </div>
  );
}

function PanelSkeleton() {
  return (
    <div className="flex min-h-screen">
      <div className="hidden w-64 border-r border-line bg-coal lg:block" />
      <div className="flex-1 p-10">
        <div className="h-8 w-48 animate-pulse bg-graphite" />
        <div className="mt-8 h-64 animate-pulse bg-coal" />
      </div>
    </div>
  );
}
