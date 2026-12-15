import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { PageHeader } from "@/components/admin/page-header";
import { PostForm } from "@/components/admin/post-form";

export const metadata: Metadata = { title: "Yazıyı Düzenle" };

export default async function EditPostPage({ params }: PageProps<"/admin/rehber/[id]">) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data: post } = await supabase.from("posts").select("*").eq("id", id).maybeSingle();
  if (!post) notFound();

  return (
    <>
      <PageHeader
        title={post.title}
        back="/admin/rehber"
        action={
          post.is_published && (
            <Link href={`/rehber/${post.slug}`} target="_blank" className="admin-btn-ghost">
              <ExternalLink className="h-3.5 w-3.5" /> Sitede Gör
            </Link>
          )
        }
      />
      <PostForm key={post.id} post={post} />
    </>
  );
}
