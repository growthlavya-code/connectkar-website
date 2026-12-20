import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { safeJsonParse } from "@/lib/utils";
import { JsonLd } from "@/components/JsonLd";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { LimeCtaBand } from "@/components/LimeCtaBand";

export const revalidate = 600;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cs = await prisma.caseStudy.findUnique({ where: { slug } });
  if (!cs || !cs.published) return {};
  return buildMetadata({
    title: cs.seoTitle,
    description: cs.metaDescription,
    path: `/case-studies/${cs.slug}`,
    canonical: cs.canonicalUrl || undefined,
    noindex: cs.noindex,
  });
}

export default async function CaseStudyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cs = await prisma.caseStudy.findUnique({ where: { slug } });
  if (!cs || !cs.published) notFound();

  const deliverables = safeJsonParse<string[]>(cs.deliverablesJson, []);
  const metrics = safeJsonParse<Array<{ label: string; value: string }>>(cs.metricsJson, []);
  const serviceSlugs = safeJsonParse<string[]>(cs.serviceSlugsJson, []);

  const services = serviceSlugs.length
    ? await prisma.service.findMany({ where: { slug: { in: serviceSlugs }, published: true } })
    : [];

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Case Studies", path: "/case-studies" },
    { name: cs.title, path: `/case-studies/${cs.slug}` },
  ];

  return (
    <article className="bg-white text-[#090B0E]">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow={`${cs.industry} • ${cs.market}`}
        badge={cs.isSamplePlaceholder ? "Editorial Template — Replace in Admin" : cs.clientName}
        title={cs.title}
        subtitle={`Client: ${cs.clientName}`}
        image={cs.coverImage}
        imageAlt={cs.coverImageAlt}
        metaPills={deliverables.slice(0, 3)}
        primaryCta={{ label: "Start Similar Engagement", href: "/request-proposal" }}
        secondaryCta={{ label: "All Case Studies", href: "/work" }}
      />

      <section className="py-16 lg:py-20">
        <div className="mx-auto grid max-w-[1320px] gap-8 px-5 sm:px-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {[
              { idx: "01", label: "Project Challenge", body: cs.challenge },
              { idx: "02", label: "Strategic Direction", body: cs.strategy },
              { idx: "03", label: "Creative & Technical Execution", body: cs.execution },
            ].map((block) => (
              <div
                key={block.idx}
                className="rounded-[14px] border border-[#E5E7EB] bg-[#F4F4F4] p-7 sm:p-8"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ADFF1C] font-mono text-xs font-bold text-[#090B0E]">
                    {block.idx}
                  </span>
                  <h2 className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#090B0E]">
                    {block.label}
                  </h2>
                </div>
                <p className="mt-4 text-base leading-relaxed text-[#24262B]">{block.body}</p>
              </div>
            ))}
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-[14px] bg-[#090B0E] p-6 text-white">
              <h2 className="font-mono text-xs uppercase tracking-wider text-[#ADFF1C]">
                Deliverables Shipped
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-white/90">
                {deliverables.map((d) => (
                  <li key={d} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#ADFF1C]" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[14px] border border-[#E5E7EB] bg-white p-6">
              <h2 className="font-mono text-xs uppercase tracking-wider text-[#64748B]">
                Outcomes &amp; Verification
              </h2>
              <div className="mt-4 space-y-3">
                {metrics.map((m, idx) => (
                  <div
                    key={idx}
                    className="rounded-[10px] bg-[#F4F4F4] p-3.5"
                  >
                    <p className="font-mono text-[10px] uppercase text-[#64748B]">{m.label}</p>
                    <p className="mt-1 text-sm font-bold text-[#090B0E]">{m.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {services.length > 0 && (
              <div className="rounded-[14px] border border-[#E5E7EB] bg-white p-6">
                <h2 className="font-mono text-xs uppercase tracking-wider text-[#64748B]">
                  Related Capabilities
                </h2>
                <div className="mt-3 flex flex-col gap-2">
                  {services.map((s) => (
                    <Link
                      key={s.id}
                      href={`/services/${s.slug}`}
                      className="inline-flex items-center justify-between rounded-[8px] bg-[#F4F4F4] px-3.5 py-2.5 text-sm font-semibold text-[#090B0E] transition-colors hover:bg-[#ADFF1C]"
                    >
                      {s.shortTitle}
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>

      <LimeCtaBand
        title="Ready To Build A Case Study Like This?"
        subtitle="Share your current funnel and goals — we'll map out your sprint plan."
        primaryLabel="Start Similar Engagement"
        primaryHref="/request-proposal"
        secondaryLabel="Book a Strategy Call"
        secondaryHref="/book-consultation"
      />
    </article>
  );
}
