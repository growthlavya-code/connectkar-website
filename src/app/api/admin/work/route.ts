import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireAdminPermission } from "@/lib/auth";
import { slugify } from "@/lib/utils";

export async function GET() {
  try {
    await requireAdminPermission("dashboard:view");
    const [caseStudies, testimonials, glossary, faqs] = await Promise.all([
      prisma.caseStudy.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.glossaryTerm.findMany({ orderBy: { term: "asc" } }),
      prisma.faqItem.findMany({ orderBy: { sortOrder: "asc" } }),
    ]);
    return NextResponse.json({ caseStudies, testimonials, glossary, faqs });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    return NextResponse.json({ error: "Failed to fetch work & resources" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAdminPermission("work:manage");
    const body = await req.json();

    if (body.kind === "caseStudy") {
      const slug = slugify(body.slug || body.title);
      const created = await prisma.caseStudy.create({
        data: {
          slug,
          title: body.title,
          clientName: body.clientName || "Confidential Client",
          industry: body.industry || "B2B & SaaS",
          market: body.market || "India",
          coverImage: body.coverImage || "/images/brand-identity.jpg",
          coverImageAlt: body.coverImageAlt || body.title,
          challenge: body.challenge || "",
          strategy: body.strategy || "",
          execution: body.execution || "",
          deliverablesJson: JSON.stringify(body.deliverables || []),
          metricsJson: JSON.stringify(body.metrics || []),
          isVerifiedMetrics: Boolean(body.isVerifiedMetrics),
          isSamplePlaceholder: Boolean(body.isSamplePlaceholder),
          featured: Boolean(body.featured),
          published: body.published !== false,
          seoTitle: body.seoTitle || `${body.title} | ConnectKar Case Study`,
          metaDescription: body.metaDescription || body.challenge?.slice(0, 155) || body.title,
        },
      });
      await recordAuditLog({
        session,
        action: "CREATE",
        entityType: "CASE_STUDY",
        entityId: created.id,
        summary: `Created case study "${created.title}"`,
      });
      revalidatePath("/");
      revalidatePath("/work");
      revalidatePath("/case-studies");
      revalidatePath("/sitemaps/case-studies.xml");
      return NextResponse.json({ caseStudy: created }, { status: 201 });
    }

    if (body.kind === "testimonial") {
      const created = await prisma.testimonial.create({
        data: {
          quote: body.quote,
          authorName: body.authorName,
          authorRole: body.authorRole || "",
          company: body.company || "",
          market: body.market || "India",
          approved: Boolean(body.approved),
          isPlaceholder: Boolean(body.isPlaceholder),
        },
      });
      revalidatePath("/");
      return NextResponse.json({ testimonial: created }, { status: 201 });
    }

    if (body.kind === "glossary") {
      const slug = slugify(body.slug || body.term);
      const created = await prisma.glossaryTerm.create({
        data: {
          slug,
          term: body.term,
          category: body.category || "AI Search",
          shortDefinition: body.shortDefinition || "",
          explanation: body.explanation || "",
          businessApplicationsJson: JSON.stringify(body.businessApplications || []),
          examplesJson: JSON.stringify(body.examples || []),
          relatedServicesJson: JSON.stringify(body.relatedServices || []),
          published: body.published !== false,
          seoTitle: body.seoTitle || `${body.term} — Marketing Glossary | ConnectKar`,
          metaDescription: body.metaDescription || body.shortDefinition || "",
        },
      });
      revalidatePath("/resources/glossary");
      revalidatePath("/sitemaps/glossary.xml");
      return NextResponse.json({ term: created }, { status: 201 });
    }

    if (body.kind === "faq") {
      const created = await prisma.faqItem.create({
        data: {
          question: body.question,
          answer: body.answer,
          category: body.category || "General",
          scopeType: body.scopeType || "GLOBAL",
          scopeSlug: body.scopeSlug || "",
          featured: Boolean(body.featured),
          published: body.published !== false,
        },
      });
      revalidatePath("/faqs");
      return NextResponse.json({ faq: created }, { status: 201 });
    }

    return NextResponse.json({ error: "Unknown kind" }, { status: 400 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Failed to save record" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    await requireAdminPermission("work:manage");
    const body = await req.json();

    if (body.kind === "caseStudy") {
      const updated = await prisma.caseStudy.update({
        where: { id: body.id },
        data: {
          published: body.published,
          featured: body.featured,
          isVerifiedMetrics: body.isVerifiedMetrics,
          isSamplePlaceholder: body.isSamplePlaceholder,
          clientName: body.clientName,
          title: body.title,
        },
      });
      revalidatePath("/");
      revalidatePath("/work");
      revalidatePath("/case-studies");
      return NextResponse.json({ caseStudy: updated });
    }

    if (body.kind === "testimonial") {
      const updated = await prisma.testimonial.update({
        where: { id: body.id },
        data: {
          approved: body.approved,
          isPlaceholder: body.isPlaceholder,
          quote: body.quote,
          authorName: body.authorName,
          company: body.company,
        },
      });
      revalidatePath("/");
      return NextResponse.json({ testimonial: updated });
    }

    return NextResponse.json({ error: "Unknown kind" }, { status: 400 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (msg === "FORBIDDEN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
