import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check, Clock, Globe2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildFaqJsonLd, buildMetadata } from "@/lib/seo";
import { safeJsonParse } from "@/lib/utils";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";

export const revalidate = 600;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const market = await prisma.internationalMarket.findUnique({ where: { slug } });
  if (!market || !market.published) return {};
  return buildMetadata({
    title: market.seoTitle,
    description: market.metaDescription,
    path: `/international/${market.slug}`,
    canonical: market.canonicalUrl || undefined,
    noindex: market.noindex,
  });
}

export default async function InternationalCountryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const market = await prisma.internationalMarket.findUnique({ where: { slug } });
  if (!market || !market.published) notFound();

  const valueProps = safeJsonParse<string[]>(market.valuePropsJson, []);
  const workflow = safeJsonParse<string[]>(market.workflowJson, []);
  const serviceSlugs = safeJsonParse<string[]>(market.servicesJson, []);
  const faqs = safeJsonParse<Array<{ question: string; answer: string }>>(market.faqsJson, []);

  const services = serviceSlugs.length
    ? await prisma.service.findMany({ where: { slug: { in: serviceSlugs }, published: true } })
    : [];

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "International", path: "/international" },
    { name: market.country, path: `/international/${market.slug}` },
  ];

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={[buildBreadcrumbJsonLd(crumbs), buildFaqJsonLd(faqs)]} />
      <Breadcrumbs items={crumbs} />

      <div className="grid gap-10 border-b border-[#E5E3DC] pb-14 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.14em]">
            <span className="inline-flex items-center gap-1.5 text-[#0F4C45]">
              <Globe2 className="h-3.5 w-3.5" />
              {market.country} ({market.region})
            </span>
            <span className="border border-[#E5E3DC] bg-white px-2.5 py-0.5 text-[#111214]">
              Billing: {market.currency} / USD
            </span>
          </div>
          <h1 className="mt-4 text-4xl font-semibold leading-[1.07] tracking-[-0.035em] text-[#111214] sm:text-5xl">
            {market.headline}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[#52565E]">{market.intro}</p>
        </div>

        <div className="border border-[#E5E3DC] bg-white p-6 lg:col-span-4">
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#0F4C45]">
            <Clock className="h-4 w-4" />
            Time-Zone &amp; Delivery
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#111214]">{market.timezoneOverlap}</p>
          <p className="mt-4 border-t border-[#E5E3DC] pt-4 text-xs leading-relaxed text-[#52565E]">
            {market.deliveryModel}
          </p>
        </div>
      </div>

      <div className="grid gap-10 border-b border-[#E5E3DC] py-14 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-semibold text-[#111214]">
            Why {market.country} teams partner with ConnectKar
          </h2>
          <ul className="mt-5 space-y-3.5">
            {valueProps.map((v, idx) => (
              <li key={idx} className="flex items-start gap-3 border border-[#E5E3DC] bg-white p-4 text-sm text-[#111214]">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0F4C45]" />
                <span>{v}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-2xl font-semibold text-[#111214]">
            Communication &amp; project workflow
          </h2>
          <ol className="mt-5 space-y-3">
            {workflow.map((w, idx) => (
              <li key={idx} className="flex items-center gap-4 border border-[#E5E3DC] bg-white px-5 py-4 text-sm text-[#111214]">
                <span className="font-mono text-xs text-[#D94326]">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span>{w}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {services.length > 0 && (
        <div className="border-b border-[#E5E3DC] py-14">
          <h2 className="text-2xl font-semibold text-[#111214]">
            Popular capabilities for {market.country} clients
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((svc) => (
              <Link
                key={svc.id}
                href={`/services/${svc.slug}`}
                className="group border border-[#E5E3DC] bg-white p-6 hover:border-[#111214]"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-[#111214] group-hover:text-[#D94326]">
                    {svc.shortTitle}
                  </h3>
                  <ArrowUpRight className="h-4 w-4 text-[#9CA0A8]" />
                </div>
                <p className="mt-2 text-xs text-[#52565E]">{svc.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-10 pt-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
            {market.country} Consultation
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-[#111214]">
            Discuss your {market.country} or India growth plan.
          </h2>
        </div>
        <div className="lg:col-span-7">
          <LeadCaptureForm
            sourceLabel={`International Page: ${market.country}`}
            defaultCountry={market.country}
            submitLabel={`Book ${market.country} Strategy Call`}
          />
        </div>
      </div>
    </div>
  );
}
