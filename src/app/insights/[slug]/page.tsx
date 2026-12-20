import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowUpRight, Calendar, Clock, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildMetadata,
} from "@/lib/seo";
import { addHeadingIds, extractHeadingsFromHtml, safeJsonParse, sanitizeHtml } from "@/lib/utils";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post || post.status !== "PUBLISHED") return {};
  return buildMetadata({
    title: post.seoTitle,
    description: post.metaDescription,
    path: `/insights/${post.slug}`,
    canonical: post.canonicalUrl || undefined,
    noindex: post.noindex,
    ogImage: post.ogImage || undefined,
    type: "article",
    publishedTime: post.publishedAt?.toISOString(),
    modifiedTime: post.contentUpdatedAt.toISOString(),
  });
}

export default async function InsightArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({
    where: { slug },
    include: { author: true },
  });

  if (!post || post.status !== "PUBLISHED") {
    notFound();
  }

  const safeHtml = addHeadingIds(sanitizeHtml(post.contentHtml));
  const toc = extractHeadingsFromHtml(safeHtml);
  const faqs = safeJsonParse<Array<{ question: string; answer: string }>>(post.faqsJson, []);
  const references = safeJsonParse<Array<{ label: string; url: string }>>(post.referencesJson, []);
  const relatedServiceSlugs = safeJsonParse<string[]>(post.relatedServicesJson, []);

  const [relatedServices, relatedPosts] = await Promise.all([
    relatedServiceSlugs.length
      ? prisma.service.findMany({
          where: { slug: { in: relatedServiceSlugs }, published: true },
        })
      : [],
    prisma.blogPost.findMany({
      where: { status: "PUBLISHED", NOT: { id: post.id } },
      orderBy: { publishedAt: "desc" },
      take: 3,
    }),
  ]);

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Insights", path: "/insights" },
    { name: post.title, path: `/insights/${post.slug}` },
  ];

  const publishedDate = post.publishedAt || post.createdAt;

  return (
    <article className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd(crumbs),
          buildArticleJsonLd({
            title: post.title,
            description: post.metaDescription,
            path: `/insights/${post.slug}`,
            image: post.coverImage,
            authorName: post.author.name,
            publishedAt: publishedDate,
            updatedAt: post.contentUpdatedAt,
            wordCount: post.wordCount,
          }),
          buildFaqJsonLd(faqs),
        ]}
      />
      <Breadcrumbs items={crumbs} />

      <header className="max-w-4xl">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-wider text-[#64748B]">
          <span className="text-[#BD3F3D]">{post.category}</span>
          <span>•</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {post.readingTime} min read ({post.wordCount} words)
          </span>
          <span>•</span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            Published{" "}
            {publishedDate.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
          <span>•</span>
          <span>
            Updated{" "}
            {post.contentUpdatedAt.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-[#090B0E] sm:text-5xl">
          {post.title}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-[#3D4C5E]">{post.excerpt}</p>
      </header>

      <div className="relative mt-10 aspect-[16/9] max-h-[520px] w-full overflow-hidden border border-[#E5E7EB]">
        <Image
          src={post.coverImage}
          alt={post.coverImageAlt}
          fill
          priority
          sizes="(max-width: 1360px) 100vw, 1360px"
          className="object-cover"
        />
      </div>

      <div className="mt-14 grid gap-12 lg:grid-cols-12">
        {/* Main Editorial Content */}
        <div className="lg:col-span-8">
          <div className="ck-prose" dangerouslySetInnerHTML={{ __html: safeHtml }} />

          {faqs.length > 0 && (
            <section className="mt-14 border-t border-[#E5E7EB] pt-10">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#BD3F3D]">
                Key Questions Answered
              </p>
              <div className="mt-5 divide-y divide-[#E5E7EB]">
                {faqs.map((f, idx) => (
                  <div key={idx} className="py-5">
                    <h2 className="text-lg font-semibold text-[#090B0E]">{f.question}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#3D4C5E]">{f.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {references.length > 0 && (
            <section className="mt-10 border border-[#E5E7EB] bg-white p-6">
              <h2 className="font-mono text-xs uppercase tracking-wider text-[#64748B]">
                References &amp; Documentation
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                {references.map((ref, idx) => (
                  <li key={idx}>
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#090B0E] underline underline-offset-4 hover:text-[#BD3F3D]"
                    >
                      {ref.label}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Author E-E-A-T Card */}
          <section className="mt-12 border border-[#E5E7EB] bg-white p-6 sm:p-8">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
              Written &amp; Reviewed By
            </p>
            <h2 className="mt-2 text-xl font-semibold text-[#090B0E]">{post.author.name}</h2>
            <p className="text-xs font-medium text-[#BD3F3D]">{post.author.role}</p>
            <p className="mt-3 text-sm leading-relaxed text-[#3D4C5E]">{post.author.bio}</p>
          </section>
        </div>

        {/* Sidebar: TOC, Related Services, CTA */}
        <aside className="space-y-6 lg:col-span-4">
          {toc.length > 0 && (
            <div className="border border-[#E5E7EB] bg-white p-6">
              <h2 className="font-mono text-xs uppercase tracking-wider text-[#64748B]">
                Table of Contents
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {toc.map((h) => (
                  <li key={h.id} className={h.level === 3 ? "pl-3 text-xs" : ""}>
                    <a href={`#${h.id}`} className="text-[#3D4C5E] hover:text-[#BD3F3D]">
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {relatedServices.length > 0 && (
            <div className="border border-[#E5E7EB] bg-white p-6">
              <h2 className="font-mono text-xs uppercase tracking-wider text-[#64748B]">
                Related Services
              </h2>
              <div className="mt-4 space-y-3">
                {relatedServices.map((s) => (
                  <Link
                    key={s.id}
                    href={`/services/${s.slug}`}
                    className="group block border-b border-[#F4F4F4] pb-3 last:border-0 last:pb-0"
                  >
                    <div className="flex items-center justify-between text-sm font-semibold text-[#090B0E] group-hover:text-[#BD3F3D]">
                      <span>{s.shortTitle}</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </div>
                    <p className="mt-1 text-xs text-[#3D4C5E]">{s.summary}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="border border-[#090B0E] bg-[#090B0E] p-6 text-[#F4F4F4]">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#BD3F3D]">
              Put Strategy Into Action
            </p>
            <h2 className="mt-2 text-xl font-semibold">Need a practical roadmap for your brand?</h2>
            <p className="mt-2 text-xs leading-relaxed text-[#B6BAC2]">
              Speak directly with ConnectKar&apos;s strategy and SEO leads—or run our automated
              website audit first.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <Link
                href="/book-consultation"
                className="bg-[#ADFF1C] text-[#090B0E] px-4 py-2.5 text-center text-xs font-medium  hover:bg-[#C6FF63]"
              >
                Book a Strategy Call
              </Link>
              <Link
                href="/tools/website-audit"
                className="border border-[#3A3D45] px-4 py-2.5 text-center text-xs font-medium text-[#F4F4F4] hover:border-white"
              >
                Run Website Marketing Audit
              </Link>
            </div>
          </div>
        </aside>
      </div>

      {relatedPosts.length > 0 && (
        <section className="mt-20 border-t border-[#E5E7EB] pt-12">
          <h2 className="text-2xl font-semibold text-[#090B0E]">Further Reading</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {relatedPosts.map((rp) => (
              <Link
                key={rp.id}
                href={`/insights/${rp.slug}`}
                className="group border border-[#E5E7EB] bg-white p-6 hover:border-[#090B0E]"
              >
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#BD3F3D]">
                  {rp.category}
                </p>
                <h3 className="mt-2 text-lg font-semibold text-[#090B0E] group-hover:text-[#BD3F3D]">
                  {rp.title}
                </h3>
                <p className="mt-2 text-xs text-[#3D4C5E]">{rp.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
