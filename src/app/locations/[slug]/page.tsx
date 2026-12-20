import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, MapPin } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildFaqJsonLd, buildMetadata } from "@/lib/seo";
import { safeJsonParse } from "@/lib/utils";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";

export const revalidate = 600;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const loc = await prisma.location.findUnique({ where: { slug } });
  if (!loc || !loc.published) return {};
  return buildMetadata({
    title: loc.seoTitle,
    description: loc.metaDescription,
    path: `/locations/${loc.slug}`,
    canonical: loc.canonicalUrl || undefined,
    noindex: loc.noindex,
  });
}

export default async function LocationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const loc = await prisma.location.findUnique({ where: { slug } });
  if (!loc || !loc.published) notFound();

  const challenges = safeJsonParse<string[]>(loc.challengesJson, []);
  const industries = safeJsonParse<string[]>(loc.industriesJson, []);
  const considerations = safeJsonParse<string[]>(loc.localConsiderationsJson, []);
  const serviceSlugs = safeJsonParse<string[]>(loc.servicesJson, []);
  const faqs = safeJsonParse<Array<{ question: string; answer: string }>>(loc.faqsJson, []);

  const services = serviceSlugs.length
    ? await prisma.service.findMany({ where: { slug: { in: serviceSlugs }, published: true } })
    : [];

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Locations", path: "/locations" },
    { name: loc.city, path: `/locations/${loc.slug}` },
  ];

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={[buildBreadcrumbJsonLd(crumbs), buildFaqJsonLd(faqs)]} />
      <Breadcrumbs items={crumbs} />

      <div className="grid gap-10 border-b border-[#E5E3DC] pb-14 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.14em]">
            <span className="inline-flex items-center gap-1.5 text-[#D94326]">
              <MapPin className="h-3.5 w-3.5" />
              {loc.city}, {loc.state}
            </span>
            <span className="border border-[#E5E3DC] bg-white px-2.5 py-0.5 text-[#111214]">
              Served Market • {loc.serviceModel} Delivery
            </span>
          </div>
          <h1 className="mt-4 text-4xl font-semibold leading-[1.07] tracking-[-0.035em] text-[#111214] sm:text-5xl">
            {loc.headline}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[#52565E]">{loc.intro}</p>
        </div>

        <div className="border border-[#E5E3DC] bg-white p-6 lg:col-span-4">
          <p className="font-mono text-xs uppercase tracking-wider text-[#767B84]">
            Service Availability
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[#52565E]">
            {loc.officeAddress ? (
              <>Verified Office: {loc.officeAddress}</>
            ) : (
              <>
                ConnectKar serves {loc.city} businesses via structured{" "}
                <strong className="text-[#111214]">{loc.serviceModel.toLowerCase()}</strong>{" "}
                collaboration with dedicated senior pods—without claiming an unverified physical
                branch office.
              </>
            )}
          </p>
          <div className="mt-5 border-t border-[#E5E3DC] pt-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#767B84]">
              Key {loc.city} Industries
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {industries.map((i) => (
                <span
                  key={i}
                  className="border border-[#E5E3DC] bg-[#FAF9F6] px-2.5 py-1 text-xs text-[#111214]"
                >
                  {i}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-10 border-b border-[#E5E3DC] py-14 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#111214]">
            Marketing challenges unique to {loc.city}
          </h2>
          <ul className="mt-5 space-y-3.5 text-sm leading-relaxed text-[#52565E]">
            {challenges.map((c, idx) => (
              <li key={idx} className="border-l-2 border-[#D94326] bg-white p-4">
                {c}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#111214]">
            Local market considerations
          </h2>
          <ul className="mt-5 space-y-3.5 text-sm leading-relaxed text-[#52565E]">
            {considerations.map((c, idx) => (
              <li key={idx} className="border border-[#E5E3DC] bg-white p-4">
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {services.length > 0 && (
        <div className="border-b border-[#E5E3DC] py-14">
          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-[#111214]">
            Available services for {loc.city} companies
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((svc) => (
              <Link
                key={svc.id}
                href={`/services/${svc.slug}`}
                className="group border border-[#E5E3DC] bg-white p-6 hover:border-[#111214]"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-[#111214] group-hover:text-[#D94326]">
                    {svc.shortTitle}
                  </h3>
                  <ArrowUpRight className="h-4 w-4 text-[#9CA0A8]" />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#52565E]">{svc.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {faqs.length > 0 && (
        <div className="border-b border-[#E5E3DC] py-14">
          <h2 className="text-2xl font-semibold text-[#111214]">{loc.city} FAQs</h2>
          <div className="mt-6 divide-y divide-[#E5E3DC] border-t border-[#E5E3DC]">
            {faqs.map((f, idx) => (
              <div key={idx} className="py-5">
                <h3 className="text-base font-semibold text-[#111214]">{f.question}</h3>
                <p className="mt-2 text-sm text-[#52565E]">{f.answer}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-10 pt-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
            {loc.city} Strategy Call
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#111214]">
            Let&apos;s plan your growth in {loc.city}.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#52565E]">
            Tell us about your current acquisition channels and targets across {loc.city} or pan-India.
          </p>
        </div>
        <div className="lg:col-span-7">
          <LeadCaptureForm
            sourceLabel={`City Page: ${loc.city}`}
            defaultCountry="India"
            defaultCity={loc.city}
            submitLabel={`Request ${loc.city} Consultation`}
          />
        </div>
      </div>
    </div>
  );
}
