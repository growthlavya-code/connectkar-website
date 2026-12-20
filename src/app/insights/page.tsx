import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { assetPath } from "@/lib/visuals";
import { JsonLd } from "@/components/JsonLd";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { LimeCtaBand } from "@/components/LimeCtaBand";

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
    <div className="bg-white text-[#090B0E]">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow="Editorial & AI Search Playbooks"
        badge={`${posts.length} Published Guides`}
        title="Original Insights Built For Decision-Makers."
        subtitle="Practical frameworks on GEO, AEO, technical SEO, AI automation, and India market entry — written by senior practitioners."
        image="/images/geo-search.jpg"
        imageAlt="Optical precision lenses representing ConnectKar research and editorial clarity"
        primaryCta={{ label: "Browse AI Glossary", href: "/resources/glossary" }}
        secondaryCta={{ label: "Run Free Audit", href: "/tools/website-audit" }}
      />

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <article
                key={post.id}
                className="seox-card-hover group flex flex-col overflow-hidden rounded-[16px] border border-[#E5E7EB] bg-white"
              >
                <Link
                  href={`/insights/${post.slug}`}
                  className="relative block aspect-[16/10] w-full overflow-hidden bg-[#090B0E]"
                >
                  <Image
                    src={assetPath(post.coverImage)}
                    alt={post.coverImageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090B0E]/75 via-transparent to-transparent" />
                  <span className="absolute left-3.5 top-3.5 rounded-full bg-[#ADFF1C] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#090B0E]">
                    {post.category}
                  </span>
                  <span className="absolute bottom-3 left-3.5 font-mono text-[11px] font-medium text-white/90">
                    {post.readingTime} min read
                  </span>
                  <span className="absolute bottom-3 right-3.5 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#090B0E] transition-colors group-hover:bg-[#ADFF1C]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
                <div className="flex flex-1 flex-col p-6">
                  <h2 className="text-xl font-bold leading-snug tracking-[-0.02em] text-[#090B0E] group-hover:text-[#BD3F3D]">
                    <Link href={`/insights/${post.slug}`}>{post.title}</Link>
                  </h2>
                  <p className="mt-2.5 line-clamp-2 flex-1 text-sm leading-relaxed text-[#4B5563]">
                    {post.excerpt}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-[#E5E7EB] pt-4 text-xs text-[#64748B]">
                    <span className="font-semibold text-[#090B0E]">{post.author.name}</span>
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
      </section>

      <LimeCtaBand
        title="Want This Framework Applied To Your Brand?"
        subtitle="Book a direct strategy call or run our live website audit."
        primaryLabel="Book a Strategy Call"
        primaryHref="/book-consultation"
        secondaryLabel="Run Website Audit"
        secondaryHref="/tools/website-audit"
      />
    </div>
  );
}
