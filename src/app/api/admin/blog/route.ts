import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { hasPermission, recordAuditLog, requireAdminPermission } from "@/lib/auth";
import { computeReadingMetrics, sanitizeHtml, slugify } from "@/lib/utils";

export async function GET(req: Request) {
  try {
    await requireAdminPermission("blog:read");
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (id) {
      const post = await prisma.blogPost.findUnique({
        where: { id },
        include: {
          author: true,
          revisions: { orderBy: { createdAt: "desc" }, take: 20 },
        },
      });
      if (!post) return NextResponse.json({ error: "Article not found" }, { status: 404 });
      return NextResponse.json({ post });
    }

    const [posts, authors, services] = await Promise.all([
      prisma.blogPost.findMany({
        include: { author: true, _count: { select: { revisions: true } } },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.author.findMany({ orderBy: { name: "asc" } }),
      prisma.service.findMany({
        select: { slug: true, shortTitle: true, title: true },
        orderBy: { sortOrder: "asc" },
      }),
    ]);

    return NextResponse.json({ posts, authors, services });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to fetch blog posts" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAdminPermission("blog:write");
    const body = await req.json();

    if (body.action === "duplicate" && body.id) {
      const orig = await prisma.blogPost.findUnique({ where: { id: body.id } });
      if (!orig) return NextResponse.json({ error: "Not found" }, { status: 404 });
      const copySlug = `${orig.slug}-copy-${Date.now().toString().slice(-4)}`;
      const dup = await prisma.blogPost.create({
        data: {
          slug: copySlug,
          title: `${orig.title} (Copy)`,
          excerpt: orig.excerpt,
          contentHtml: orig.contentHtml,
          category: orig.category,
          tagsJson: orig.tagsJson,
          coverImage: orig.coverImage,
          coverImageAlt: orig.coverImageAlt,
          authorId: orig.authorId,
          status: "DRAFT",
          featured: false,
          wordCount: orig.wordCount,
          readingTime: orig.readingTime,
          faqsJson: orig.faqsJson,
          relatedServicesJson: orig.relatedServicesJson,
          referencesJson: orig.referencesJson,
          seoTitle: `${orig.seoTitle} (Draft)`,
          metaDescription: orig.metaDescription,
          primaryKeyword: orig.primaryKeyword,
          supportingKeywordsJson: orig.supportingKeywordsJson,
        },
      });
      return NextResponse.json({ post: dup }, { status: 201 });
    }

    const title = String(body.title || "Untitled Article").trim();
    const rawSlug = body.slug ? slugify(String(body.slug)) : slugify(title);
    const cleanHtml = sanitizeHtml(String(body.contentHtml || "<p>Start writing...</p>"));
    const { wordCount, readingTime } = computeReadingMetrics(cleanHtml);

    let authorId = body.authorId;
    if (!authorId) {
      const firstAuthor = await prisma.author.findFirst();
      authorId = firstAuthor?.id;
    }
    if (!authorId) {
      return NextResponse.json({ error: "No author configured" }, { status: 400 });
    }

    let requestedStatus = String(body.status || "DRAFT");
    if (requestedStatus === "PUBLISHED" && !hasPermission(session.role, "blog:publish")) {
      requestedStatus = "EDITORIAL_REVIEW";
    }

    const uniqueSlug = (await prisma.blogPost.findUnique({ where: { slug: rawSlug } }))
      ? `${rawSlug}-${Date.now().toString().slice(-4)}`
      : rawSlug;

    const post = await prisma.blogPost.create({
      data: {
        slug: uniqueSlug,
        title,
        excerpt: String(body.excerpt || "").trim() || `${title} — ConnectKar editorial guide.`,
        contentHtml: cleanHtml,
        category: String(body.category || "Marketing Strategy"),
        tagsJson: JSON.stringify(Array.isArray(body.tags) ? body.tags : []),
        coverImage: String(body.coverImage || "/images/hero-studio.jpg"),
        coverImageAlt: String(body.coverImageAlt || title),
        authorId,
        status: requestedStatus,
        featured: Boolean(body.featured),
        wordCount,
        readingTime,
        faqsJson: JSON.stringify(Array.isArray(body.faqs) ? body.faqs : []),
        relatedServicesJson: JSON.stringify(Array.isArray(body.relatedServices) ? body.relatedServices : []),
        referencesJson: JSON.stringify(Array.isArray(body.references) ? body.references : []),
        seoTitle: String(body.seoTitle || `${title} | ConnectKar`).slice(0, 120),
        metaDescription: String(body.metaDescription || body.excerpt || title).slice(0, 220),
        canonicalUrl: String(body.canonicalUrl || ""),
        primaryKeyword: String(body.primaryKeyword || ""),
        supportingKeywordsJson: JSON.stringify(
          Array.isArray(body.supportingKeywords) ? body.supportingKeywords : []
        ),
        ogImage: String(body.ogImage || ""),
        noindex: Boolean(body.noindex),
        publishedAt: requestedStatus === "PUBLISHED" ? new Date() : body.scheduledAt ? new Date(body.scheduledAt) : null,
        scheduledAt: body.scheduledAt ? new Date(body.scheduledAt) : null,
      },
    });

    await prisma.blogRevision.create({
      data: {
        postId: post.id,
        title: post.title,
        contentHtml: post.contentHtml,
        excerpt: post.excerpt,
        editorEmail: session.email,
        note: "Initial version",
      },
    });

    await recordAuditLog({
      session,
      action: "CREATE",
      entityType: "BLOG_POST",
      entityId: post.id,
      summary: `Created article "${post.title}" (${post.status})`,
    });

    revalidatePath("/insights");
    revalidatePath(`/insights/${post.slug}`);
    revalidatePath("/sitemaps/blogs.xml");

    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    console.error(err);
    return NextResponse.json({ error: "Failed to create article" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await requireAdminPermission("blog:write");
    const body = await req.json();

    // Bulk status update
    if (Array.isArray(body.bulkIds) && body.bulkStatus) {
      if (body.bulkStatus === "PUBLISHED" && !hasPermission(session.role, "blog:publish")) {
        return NextResponse.json({ error: "Role lacks publish permission" }, { status: 403 });
      }
      await prisma.blogPost.updateMany({
        where: { id: { in: body.bulkIds } },
        data: {
          status: body.bulkStatus,
          ...(body.bulkStatus === "PUBLISHED" ? { publishedAt: new Date() } : {}),
        },
      });
      revalidatePath("/insights");
      revalidatePath("/sitemaps/blogs.xml");
      return NextResponse.json({ ok: true });
    }

    const { id } = body;
    if (!id) return NextResponse.json({ error: "Article ID required" }, { status: 400 });

    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Article not found" }, { status: 404 });

    // Restore revision action
    if (body.restoreRevisionId) {
      const rev = await prisma.blogRevision.findUnique({ where: { id: body.restoreRevisionId } });
      if (!rev || rev.postId !== id) {
        return NextResponse.json({ error: "Revision not found" }, { status: 404 });
      }
      const { wordCount, readingTime } = computeReadingMetrics(rev.contentHtml);
      const restored = await prisma.blogPost.update({
        where: { id },
        data: {
          title: rev.title,
          excerpt: rev.excerpt,
          contentHtml: rev.contentHtml,
          wordCount,
          readingTime,
          contentUpdatedAt: new Date(),
        },
      });
      return NextResponse.json({ post: restored });
    }

    let nextStatus = body.status ?? existing.status;
    if (nextStatus === "PUBLISHED" && existing.status !== "PUBLISHED" && !hasPermission(session.role, "blog:publish")) {
      return NextResponse.json(
        { error: "Your role cannot publish directly. Submit to Editorial Review or SEO Review." },
        { status: 403 }
      );
    }

    const nextSlug = body.slug ? slugify(String(body.slug)) : existing.slug;
    const cleanHtml =
      body.contentHtml !== undefined ? sanitizeHtml(String(body.contentHtml)) : existing.contentHtml;
    const contentChanged =
      cleanHtml !== existing.contentHtml ||
      (body.title !== undefined && body.title !== existing.title);
    const { wordCount, readingTime } = computeReadingMetrics(cleanHtml);

    // Automatic 301 redirect creation when published slug changes
    let redirectCreated = false;
    if (
      nextSlug !== existing.slug &&
      existing.status === "PUBLISHED" &&
      body.createRedirect !== false
    ) {
      await prisma.redirectRule.upsert({
        where: { fromPath: `/insights/${existing.slug}` },
        update: { toPath: `/insights/${nextSlug}`, active: true },
        create: {
          fromPath: `/insights/${existing.slug}`,
          toPath: `/insights/${nextSlug}`,
          statusCode: 301,
          active: true,
          note: `Auto-created when article slug changed by ${session.email}`,
        },
      });
      redirectCreated = true;
    }

    const updated = await prisma.blogPost.update({
      where: { id },
      data: {
        slug: nextSlug,
        title: body.title ?? existing.title,
        excerpt: body.excerpt ?? existing.excerpt,
        contentHtml: cleanHtml,
        category: body.category ?? existing.category,
        tagsJson: body.tags !== undefined ? JSON.stringify(body.tags) : existing.tagsJson,
        coverImage: body.coverImage ?? existing.coverImage,
        coverImageAlt: body.coverImageAlt ?? existing.coverImageAlt,
        authorId: body.authorId ?? existing.authorId,
        status: nextStatus,
        featured: body.featured !== undefined ? Boolean(body.featured) : existing.featured,
        wordCount,
        readingTime,
        faqsJson: body.faqs !== undefined ? JSON.stringify(body.faqs) : existing.faqsJson,
        relatedServicesJson:
          body.relatedServices !== undefined
            ? JSON.stringify(body.relatedServices)
            : existing.relatedServicesJson,
        referencesJson:
          body.references !== undefined ? JSON.stringify(body.references) : existing.referencesJson,
        seoTitle: body.seoTitle ?? existing.seoTitle,
        metaDescription: body.metaDescription ?? existing.metaDescription,
        canonicalUrl: body.canonicalUrl ?? existing.canonicalUrl,
        primaryKeyword: body.primaryKeyword ?? existing.primaryKeyword,
        supportingKeywordsJson:
          body.supportingKeywords !== undefined
            ? JSON.stringify(body.supportingKeywords)
            : existing.supportingKeywordsJson,
        ogImage: body.ogImage ?? existing.ogImage,
        noindex: body.noindex !== undefined ? Boolean(body.noindex) : existing.noindex,
        publishedAt:
          nextStatus === "PUBLISHED" && !existing.publishedAt ? new Date() : existing.publishedAt,
        scheduledAt: body.scheduledAt !== undefined ? (body.scheduledAt ? new Date(body.scheduledAt) : null) : existing.scheduledAt,
        ...(contentChanged ? { contentUpdatedAt: new Date() } : {}),
      },
    });

    if (contentChanged) {
      await prisma.blogRevision.create({
        data: {
          postId: id,
          title: updated.title,
          contentHtml: updated.contentHtml,
          excerpt: updated.excerpt,
          editorEmail: session.email,
          note: body.revisionNote || "Saved edit",
        },
      });
    }

    await recordAuditLog({
      session,
      action: "UPDATE",
      entityType: "BLOG_POST",
      entityId: id,
      summary: `Updated article "${updated.title}" (${updated.status})`,
    });

    revalidatePath("/insights");
    revalidatePath(`/insights/${existing.slug}`);
    revalidatePath(`/insights/${updated.slug}`);
    revalidatePath("/sitemaps/blogs.xml");

    return NextResponse.json({ post: updated, redirectCreated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    console.error(err);
    return NextResponse.json({ error: "Failed to update article" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await requireAdminPermission("blog:delete");
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    await prisma.blogPost.delete({ where: { id } });
    await recordAuditLog({
      session,
      action: "DELETE",
      entityType: "BLOG_POST",
      entityId: id,
      summary: `Deleted article "${existing.title}"`,
    });

    revalidatePath("/insights");
    revalidatePath("/sitemaps/blogs.xml");
    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}
