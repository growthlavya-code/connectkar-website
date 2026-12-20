import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { safeJsonParse } from "@/lib/utils";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";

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
    <article className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />

      <div className="max-w-4xl">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#64748B]">
          <span className="text-[#BD3F3D]">{cs.industry}</span>
          <span>•</span>
          <span>{cs.market}</span>
          {cs.isSamplePlaceholder && (
            <span className="border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-amber-900">
              Editorial Template — Update with Approved Client Metrics in Admin
            </span>
          )}
        </div>
        <h1 className="mt-4 text-3xl font-semibold leading-[1.08] tracking-[-0.03em] text-[#090B0E] sm:text-5xl">
          {cs.title}
        </h1>
        <p className="mt-4 font-mono text-xs text-[#3D4C5E]">Client: {cs.clientName}</p>
      </div>

      <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden border border-[#E5E7EB]">
        <Image
          src={cs.coverImage}
          alt={cs.coverImageAlt}
          fill
          priority
          sizes="(max-width: 1360px) 100vw, 1360px"
          className="object-cover"
        />
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-12">
        <div className="space-y-10 lg:col-span-8">
          <section className="border-b border-[#E5E7EB] pb-8">
            <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#BD3F3D]">
              01 / Project Challenge
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#24262B]">{cs.challenge}</p>
          </section>

          <section className="border-b border-[#E5E7EB] pb-8">
            <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#BD3F3D]">
              02 / Strategic Direction
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#24262B]">{cs.strategy}</p>
          </section>

          <section>
            <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#BD3F3D]">
              03 / Creative &amp; Technical Execution
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#24262B]">{cs.execution}</p>
          </section>
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <div className="border border-[#E5E7EB] bg-white p-6">
            <h2 className="font-mono text-xs uppercase tracking-wider text-[#64748B]">
              Deliverables
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#090B0E]">
              {deliverables.map((d) => (
                <li key={d} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F4C45]" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-[#E5E7EB] bg-white p-6">
            <h2 className="font-mono text-xs uppercase tracking-wider text-[#64748B]">
              Outcomes &amp; Verification
            </h2>
            <div className="mt-4 space-y-3">
              {metrics.map((m, idx) => (
                <div key={idx} className="border-b border-[#F4F4F4] pb-2.5 last:border-0">
                  <p className="font-mono text-[11px] uppercase text-[#64748B]">{m.label}</p>
                  <p className="mt-1 text-sm font-semibold text-[#090B0E]">{m.value}</p>
                </div>
              ))}
            </div>
          </div>

          {services.length > 0 && (
            <div className="border border-[#E5E7EB] bg-white p-6">
              <h2 className="font-mono text-xs uppercase tracking-wider text-[#64748B]">
                Related Capabilities
              </h2>
              <div className="mt-3 flex flex-col gap-2">
                {services.map((s) => (
                  <Link
                    key={s.id}
                    href={`/services/${s.slug}`}
                    className="inline-flex items-center justify-between text-sm font-medium text-[#090B0E] hover:text-[#BD3F3D]"
                  >
                    {s.shortTitle}
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          <Link
            href="/request-proposal"
            className="flex w-full items-center justify-center gap-2 bg-[#090B0E] px-5 py-3.5 text-sm font-medium text-white hover:bg-[#ADFF1C] hover:text-[#090B0E]"
          >
            Start a Similar Engagement
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </aside>
      </div>
    </article>
  );
}
