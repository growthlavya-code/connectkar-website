import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import { prisma } from "@/lib/prisma";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildMetadata,
  buildServiceJsonLd,
} from "@/lib/seo";
import { safeJsonParse } from "@/lib/utils";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";

export const revalidate = 600;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = await prisma.service.findUnique({ where: { slug } });
  if (!service || !service.published) return {};
  return buildMetadata({
    title: service.seoTitle,
    description: service.metaDescription,
    path: `/services/${service.slug}`,
    canonical: service.canonicalUrl || undefined,
    noindex: service.noindex,
    ogImage: service.ogImage || undefined,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = await prisma.service.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!service || !service.published) {
    notFound();
  }

  const problems = safeJsonParse<string[]>(service.problemsJson, []);
  const deliverables = safeJsonParse<string[]>(service.deliverablesJson, []);
  const processSteps = safeJsonParse<string[]>(service.processJson, []);
  const differentiators = safeJsonParse<string[]>(service.differentiatorsJson, []);
  const industries = safeJsonParse<string[]>(service.industriesJson, []);
  const faqs = safeJsonParse<Array<{ question: string; answer: string }>>(service.faqsJson, []);
  const relatedSlugs = safeJsonParse<string[]>(service.relatedSlugsJson, []);

  const [relatedServices, relatedCases] = await Promise.all([
    relatedSlugs.length
      ? prisma.service.findMany({
          where: { slug: { in: relatedSlugs }, published: true },
        })
      : prisma.service.findMany({
          where: { published: true, NOT: { id: service.id } },
          take: 3,
        }),
    prisma.caseStudy.findMany({
      where: { published: true },
      take: 2,
    }),
  ]);

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: service.shortTitle, path: `/services/${service.slug}` },
  ];

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd(crumbs),
          buildServiceJsonLd({
            name: service.title,
            description: service.summary,
            path: `/services/${service.slug}`,
            categoryName: service.category.name,
          }),
          buildFaqJsonLd(faqs),
        ]}
      />
      <Breadcrumbs items={crumbs} />

      {/* Header */}
      <div className="grid gap-10 border-b border-[#E5E3DC] pb-14 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.14em]">
            <span className="text-[#D94326]">{service.category.name}</span>
            <span className="text-[#B4B7BE]">•</span>
            <span className="border border-[#E5E3DC] bg-white px-2.5 py-0.5 text-[#111214]">
              Capability: {service.capabilityStatus}
            </span>
          </div>
          <h1 className="mt-4 text-4xl font-semibold leading-[1.07] tracking-[-0.035em] text-[#111214] sm:text-5xl lg:text-6xl">
            {service.title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[#52565E]">
            {service.heroIntro}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#enquire"
              className="inline-flex items-center gap-2 bg-[#111214] px-6 py-3.5 text-sm font-medium text-white hover:bg-[#D94326]"
            >
              Book a Strategy Call
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <Link
              href="/tools/budget-estimator"
              className="border border-[#111214] px-6 py-3.5 text-sm font-medium text-[#111214] hover:bg-[#111214] hover:text-white"
            >
              Estimate Indicative Budget
            </Link>
          </div>
        </div>
        <div className="border border-[#E5E3DC] bg-white p-6 lg:col-span-4">
          <p className="font-mono text-xs uppercase tracking-wider text-[#767B84]">
            Service Snapshot
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#52565E]">{service.summary}</p>
          {industries.length > 0 && (
            <div className="mt-5 border-t border-[#E5E3DC] pt-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#767B84]">
                Applicable Industries
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {industries.map((ind) => (
                  <span
                    key={ind}
                    className="border border-[#E5E3DC] bg-[#FAF9F6] px-2.5 py-1 text-xs text-[#111214]"
                  >
                    {ind}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Business Problems & Deliverables */}
      <div className="grid gap-10 border-b border-[#E5E3DC] py-16 lg:grid-cols-2">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
            Business Problems Addressed
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-[#111214] sm:text-3xl">
            Where growth typically stalls before engagement.
          </h2>
          <ul className="mt-6 space-y-4">
            {problems.map((p, i) => (
              <li key={i} className="flex gap-3 border-b border-[#E5E3DC] pb-4 text-sm text-[#52565E]">
                <span className="font-mono text-xs text-[#D94326]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border border-[#E5E3DC] bg-white p-7 sm:p-9">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#0F4C45]">
            Confirmed Deliverables
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-[#111214]">
            What you receive with ConnectKar.
          </h2>
          <ul className="mt-6 space-y-3.5">
            {deliverables.map((d, i) => (
              <li key={i} className="flex items-start gap-3 text-sm leading-relaxed text-[#111214]">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F4C45]" />
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Working Process & Differentiators */}
      <div className="grid gap-10 border-b border-[#E5E3DC] py-16 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
            Working Process
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-[#111214]">
            How we execute step by step.
          </h2>
          <ol className="mt-6 space-y-3">
            {processSteps.map((step, idx) => (
              <li
                key={idx}
                className="flex items-center gap-4 border border-[#E5E3DC] bg-white px-5 py-4"
              >
                <span className="font-mono text-xs font-semibold text-[#D94326]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="text-sm font-medium text-[#111214]">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-5">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#767B84]">
            Why ConnectKar
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-[#111214]">
            Practical differentiating strengths.
          </h2>
          <div className="mt-6 space-y-4">
            {differentiators.map((diff, idx) => (
              <div key={idx} className="border-l-2 border-[#D94326] bg-white p-5 text-sm leading-relaxed text-[#52565E]">
                {diff}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Relevant Case Studies */}
      {relatedCases.length > 0 && (
        <div className="border-b border-[#E5E3DC] py-16">
          <div className="flex items-end justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
                Selected Case Studies
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-[#111214]">
                See how strategy translates into structured execution.
              </h2>
            </div>
            <Link href="/case-studies" className="text-sm font-medium underline underline-offset-4">
              View All
            </Link>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {relatedCases.map((cs) => (
              <Link
                key={cs.id}
                href={`/case-studies/${cs.slug}`}
                className="group border border-[#E5E3DC] bg-white p-6 hover:border-[#111214]"
              >
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#767B84]">
                  {cs.industry} • {cs.market}
                </p>
                <h3 className="mt-2 text-xl font-semibold text-[#111214] group-hover:text-[#D94326]">
                  {cs.title}
                </h3>
                <p className="mt-2 text-sm text-[#52565E]">{cs.strategy}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* FAQs */}
      {faqs.length > 0 && (
        <div className="border-b border-[#E5E3DC] py-16">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
            Frequently Asked Questions
          </p>
          <h2 className="mt-2 text-2xl font-semibold text-[#111214]">
            Direct answers about {service.shortTitle}.
          </h2>
          <div className="mt-8 divide-y divide-[#E5E3DC] border-t border-[#E5E3DC]">
            {faqs.map((f, idx) => (
              <div key={idx} className="py-6">
                <h3 className="text-lg font-semibold text-[#111214]">{f.question}</h3>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#52565E]">
                  {f.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Related Services */}
      {relatedServices.length > 0 && (
        <div className="border-b border-[#E5E3DC] py-14">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#767B84]">
            Related Services
          </p>
          <div className="mt-5 grid gap-5 sm:grid-cols-3">
            {relatedServices.map((rel) => (
              <Link
                key={rel.id}
                href={`/services/${rel.slug}`}
                className="group border border-[#E5E3DC] bg-white p-5 hover:border-[#111214]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#111214] group-hover:text-[#D94326]">
                    {rel.shortTitle}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#9CA0A8]" />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#52565E]">{rel.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Consultation CTA */}
      <div id="enquire" className="grid gap-10 pt-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
            Consultation
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#111214]">
            Discuss {service.shortTitle} for your business.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#52565E]">
            Share your current funnel, website URL, and objectives. We will prepare practical
            observations before our first call.
          </p>
        </div>
        <div className="lg:col-span-7">
          <LeadCaptureForm
            sourceLabel={`Service Page: ${service.shortTitle}`}
            defaultService={service.shortTitle}
            submitLabel={`Request ${service.shortTitle} Consultation`}
          />
        </div>
      </div>
    </div>
  );
}
