import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";

export const revalidate = 300;

export async function generateMetadata() {
  return buildMetadata({
    title: "Insights, Marketing Guides & AI Search Playbooks | ConnectKar",
    description:
      "Original articles and practical guides on technical SEO, AEO, GEO, India market entry, performance marketing, and choosing an agency partner.",
    path: "/insights",
  });
}

export default async function InsightsPage() {
  const now = new Date();
  const posts = await prisma.blogPost.findMany({
    where: {
      status: "PUBLISHED",
      OR: [{ publishedAt: null }, { publishedAt: { lte: now } }],
    },
    include: { author: true },
    orderBy: { publishedAt: "desc" },
  });

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Insights & Blog", path: "/insights" },
  ];

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />

      <div className="flex flex-col justify-between gap-6 border-b border-[#E5E7EB] pb-12 md:flex-row md:items-end">
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#BD3F3D]">
            Editorial &amp; Topical Authority
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-[-0.035em] text-[#090B0E] sm:text-6xl">
            Insights built for decision-makers, not algorithms.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#3D4C5E]">
            Practical frameworks written and reviewed by ConnectKar&apos;s strategy, SEO, and
            engineering teams—never mass-generated filler.
          </p>
        </div>
        <Link
          href="/resources/glossary"
          className="shrink-0 border border-[#090B0E] px-5 py-2.5 text-sm font-medium text-[#090B0E] hover:bg-[#090B0E] hover:text-white"
        >
          Browse Marketing Glossary →
        </Link>
      </div>

      <div className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <article
            key={post.id}
            className="group flex flex-col border border-[#E5E7EB] bg-white"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EAE7DF]">
              <Image
                src={post.coverImage}
                alt={post.coverImageAlt}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
                <span className="text-[#BD3F3D]">{post.category}</span>
                <span>{post.readingTime} min read</span>
              </div>
              <h2 className="mt-3 text-xl font-semibold leading-snug tracking-[-0.02em] text-[#090B0E] group-hover:text-[#BD3F3D]">
                <Link href={`/insights/${post.slug}`}>{post.title}</Link>
              </h2>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-[#3D4C5E]">{post.excerpt}</p>
              <div className="mt-5 flex items-center justify-between border-t border-[#F4F4F4] pt-4 text-xs text-[#64748B]">
                <span>{post.author.name}</span>
                <span>
                  {post.publishedAt
                    ? new Date(post.publishedAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "Updated"}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
