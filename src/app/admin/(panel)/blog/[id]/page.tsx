import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import { TiptapBlogEditor } from "@/components/admin/TiptapBlogEditor";

export const dynamic = "force-dynamic";

export default async function AdminBlogEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [authors, services] = await Promise.all([
    prisma.author.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.service.findMany({
      orderBy: { sortOrder: "asc" },
      select: { slug: true, shortTitle: true },
    }),
  ]);

  if (id === "new") {
    return <TiptapBlogEditor authors={authors} services={services} />;
  }

  const post = await prisma.blogPost.findUnique({
    where: { id },
    include: { revisions: { orderBy: { createdAt: "desc" }, take: 15 } },
  });

  if (!post) notFound();

  return (
    <TiptapBlogEditor
      authors={authors}
      services={services}
      initialPost={{
        id: post.id,
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        contentHtml: post.contentHtml,
        category: post.category,
        tags: safeJsonParse<string[]>(post.tagsJson, []),
        coverImage: post.coverImage,
        coverImageAlt: post.coverImageAlt,
        authorId: post.authorId,
        status: post.status,
        featured: post.featured,
        faqs: safeJsonParse<Array<{ question: string; answer: string }>>(post.faqsJson, []),
        relatedServices: safeJsonParse<string[]>(post.relatedServicesJson, []),
        seoTitle: post.seoTitle,
        metaDescription: post.metaDescription,
        canonicalUrl: post.canonicalUrl,
        primaryKeyword: post.primaryKeyword,
        ogImage: post.ogImage,
        noindex: post.noindex,
        scheduledAt: post.scheduledAt ? post.scheduledAt.toISOString().slice(0, 16) : "",
        revisions: post.revisions.map((r) => ({
          id: r.id,
          title: r.title,
          editorEmail: r.editorEmail,
          note: r.note,
          createdAt: r.createdAt.toISOString(),
        })),
      }}
    />
  );
}
