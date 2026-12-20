import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildMetadata,
} from "@/lib/seo";
import { addHeadingIds, extractHeadingsFromHtml, safeJsonParse, sanitizeHtml } from "@/lib/utils";
import { JsonLd } from "@/components/JsonLd";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { LimeCtaBand } from "@/components/LimeCtaBand";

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
  const pubStr = publishedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const updStr = post.contentUpdatedAt.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <article className="bg-white text-[#090B0E]">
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

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow={post.category}
        badge={`${post.readingTime} min read`}
        title={post.title}
        subtitle={post.excerpt}
        image={post.coverImage}
        imageAlt={post.coverImageAlt}
        metaPills={[`By ${post.author.name}`, `Published ${pubStr}`, `Updated ${updStr}`]}
      />

      <section className="py-14 lg:py-20">
        <div className="mx-auto grid max-w-[1320px] gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="ck-prose" dangerouslySetInnerHTML={{ __html: safeHtml }} />

            {faqs.length > 0 && (
              <section className="mt-12 rounded-[14px] bg-[#F4F4F4] p-7">
                <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#BD3F3D]">
                  Key Questions Answered
                </span>
                <div className="mt-5 space-y-4">
                  {faqs.map((f, idx) => (
                    <div
                      key={idx}
                      className="rounded-[10px] border border-[#E5E7EB] bg-white p-5"
                    >
                      <h2 className="text-base font-bold text-[#090B0E]">{f.question}</h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">{f.answer}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {references.length > 0 && (
              <section className="mt-8 rounded-[14px] border border-[#E5E7EB] bg-white p-6">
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
                        className="inline-flex items-center gap-1.5 font-medium text-[#090B0E] underline underline-offset-4 hover:text-[#BD3F3D]"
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
            <section className="mt-10 rounded-[14px] bg-[#090B0E] p-7 text-white">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#ADFF1C]">
                Written &amp; Reviewed By
              </p>
              <h2 className="mt-2 text-xl font-bold text-white">{post.author.name}</h2>
              <p className="text-xs font-semibold text-[#ADFF1C]/90">{post.author.role}</p>
              <p className="mt-3 text-sm leading-relaxed text-white/75">{post.author.bio}</p>
            </section>
          </div>

          <aside className="space-y-6 lg:col-span-4">
            {toc.length > 0 && (
              <div className="rounded-[14px] border border-[#E5E7EB] bg-[#F4F4F4] p-6">
                <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[#090B0E]">
                  Table of Contents
                </h2>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {toc.map((h) => (
                    <li key={h.id} className={h.level === 3 ? "pl-3 text-xs" : ""}>
                      <a
                        href={`#${h.id}`}
                        className="font-medium text-[#3D4C5E] hover:text-[#BD3F3D]"
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {relatedServices.length > 0 && (
              <div className="rounded-[14px] border border-[#E5E7EB] bg-white p-6">
                <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Related Services
                </h2>
                <div className="mt-4 space-y-2.5">
                  {relatedServices.map((s) => (
                    <Link
                      key={s.id}
                      href={`/services/${s.slug}`}
                      className="flex items-center justify-between rounded-[10px] bg-[#F4F4F4] px-4 py-3 text-sm font-semibold text-[#090B0E] transition-colors hover:bg-[#ADFF1C]"
                    >
                      <span>{s.shortTitle}</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-[14px] bg-[#090B0E] p-6 text-white">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#ADFF1C]">
                Put Strategy Into Action
              </p>
              <h2 className="mt-2 text-xl font-bold">Need A Roadmap For Your Brand?</h2>
              <p className="mt-2 text-xs leading-relaxed text-white/75">
                Speak directly with ConnectKar&apos;s AI &amp; SEO leads — or run our live website
                audit first.
              </p>
              <div className="mt-5 flex flex-col gap-2.5">
                <Link href="/book-consultation" className="seox-btn-lime justify-center py-2.5 text-xs">
                  Book a Strategy Call
                </Link>
                <Link
                  href="/tools/website-audit"
                  className="rounded-full border border-white/25 px-4 py-2.5 text-center text-xs font-semibold text-white hover:border-[#ADFF1C] hover:text-[#ADFF1C]"
                >
                  Run Website Marketing Audit
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {relatedPosts.length > 0 && (
          <div className="mx-auto mt-16 max-w-[1320px] border-t border-[#E5E7EB] px-5 pt-12 sm:px-8">
            <h2 className="text-2xl font-bold tracking-[-0.025em] text-[#090B0E]">
              Further Reading
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {relatedPosts.map((rp) => (
                <Link
                  key={rp.id}
                  href={`/insights/${rp.slug}`}
                  className="seox-card-hover group rounded-[14px] border border-[#E5E7EB] bg-[#F4F4F4] p-6 hover:bg-white"
                >
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#BD3F3D]">
                    {rp.category}
                  </p>
                  <h3 className="mt-2 text-lg font-bold text-[#090B0E] group-hover:text-[#BD3F3D]">
                    {rp.title}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      <LimeCtaBand />
    </article>
  );
}
