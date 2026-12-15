import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin/auth";
import { PageHeader } from "@/components/admin/page-header";
import { PostForm } from "@/components/admin/post-form";

export const metadata: Metadata = { title: "Yeni Yazı" };

export default async function NewPostPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="Yeni Yazı" back="/admin/rehber" />
      <PostForm />
    </>
  );
}
