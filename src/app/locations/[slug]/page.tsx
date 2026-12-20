import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check, MapPin } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildFaqJsonLd, buildMetadata } from "@/lib/seo";
import { safeJsonParse } from "@/lib/utils";
import { assetPath, getVisualForService } from "@/lib/visuals";
import { JsonLd } from "@/components/JsonLd";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { SeoxSparkIcon } from "@/components/BrandMark";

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
    <div className="bg-white text-[#090B0E]">
      <JsonLd data={[buildBreadcrumbJsonLd(crumbs), buildFaqJsonLd(faqs)]} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow={`${loc.city}, ${loc.state}`}
        badge={`Served Market • ${loc.serviceModel} Delivery`}
        title={loc.headline}
        subtitle={loc.intro}
        image="/images/india-global.jpg"
        imageAlt={`ConnectKar AI-led marketing and growth delivery for ${loc.city} businesses`}
        metaPills={industries.slice(0, 4)}
        primaryCta={{ label: `Book ${loc.city} Strategy Call`, href: "#enquire" }}
        secondaryCta={{ label: "Explore 24 Services", href: "/services" }}
      />

      {/* Transparent Service Availability Banner */}
      <div className="border-b border-[#E5E7EB] bg-[#F4F4F4] py-4">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-5 text-xs font-medium text-[#3D4C5E] sm:px-8">
          <span className="inline-flex items-center gap-2 text-[#090B0E]">
            <MapPin className="h-4 w-4 text-[#BD3F3D]" />
            {loc.officeAddress ? (
              <>Verified Office: {loc.officeAddress}</>
            ) : (
              <>
                <strong>Served Market Disclosure:</strong> ConnectKar serves {loc.city} businesses
                through dedicated {loc.serviceModel.toLowerCase()} pods — without claiming an
                unverified physical branch office.
              </>
            )}
          </span>
        </div>
      </div>

      {/* Challenges vs Local Market Playbook */}
      <section className="py-16 lg:py-20">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-[16px] bg-[#090B0E] p-7 text-white sm:p-9">
              <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-[#ADFF1C]">
                <SeoxSparkIcon className="h-3.5 w-3.5" />
                {loc.city} Market Friction
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-[-0.025em] sm:text-3xl">
                Challenges Unique To {loc.city}.
              </h2>
              <ul className="mt-6 space-y-3">
                {challenges.map((c, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-[10px] border border-white/10 bg-white/[0.04] p-4 text-sm text-white/85"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ADFF1C] font-mono text-[11px] font-bold text-[#090B0E]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[16px] border border-[#E5E7EB] bg-[#F4F4F4] p-7 sm:p-9">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#BD3F3D]">
                Local Playbook
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-[-0.025em] text-[#090B0E] sm:text-3xl">
                How We Win In {loc.city}.
              </h2>
              <ul className="mt-6 space-y-3">
                {considerations.map((c, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-[10px] border border-[#E5E7EB] bg-white p-4 text-sm font-medium text-[#090B0E]"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#090B0E] text-[#ADFF1C]">
                      <Check className="h-3 w-3" />
                    </span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Image-First Available Services */}
      {services.length > 0 && (
        <section className="bg-[#F4F4F4] py-16 lg:py-20">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
            <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#BD3F3D]">
              Capabilities In {loc.city}
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-[-0.03em] text-[#090B0E] sm:text-3xl">
              Available Services For {loc.city} Teams.
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {services.map((svc) => {
                const visual = getVisualForService(svc.slug);
                return (
                  <Link
                    key={svc.id}
                    href={`/services/${svc.slug}`}
                    className="seox-card-hover group overflow-hidden rounded-[14px] border border-[#E5E7EB] bg-white"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#090B0E]">
                      <Image
                        src={assetPath(visual.src)}
                        alt={visual.alt}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <span className="absolute bottom-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#090B0E] transition-colors group-hover:bg-[#ADFF1C]">
                        <ArrowUpRight className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="p-5">
                      <h3 className="text-lg font-bold text-[#090B0E] group-hover:text-[#BD3F3D]">
                        {svc.shortTitle}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#4B5563]">
                        {svc.summary}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* FAQs */}
      {faqs.length > 0 && (
        <section className="py-16 lg:py-20">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
            <h2 className="text-2xl font-bold tracking-[-0.03em] text-[#090B0E] sm:text-3xl">
              {loc.city} FAQs.
            </h2>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {faqs.map((f, idx) => (
                <div
                  key={idx}
                  className="rounded-[12px] border border-[#E5E7EB] bg-[#F4F4F4] p-6"
                >
                  <h3 className="text-base font-bold text-[#090B0E]">{f.question}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">{f.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Electric Lime City Conversion Section */}
      <section id="enquire" className="bg-[#ADFF1C] py-16 text-[#090B0E] lg:py-20">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#090B0E] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#ADFF1C]">
              {loc.city} Strategy Desk
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-[#090B0E] sm:text-4xl">
              Plan Your {loc.city} Growth Sprint.
            </h2>
            <p className="mt-3 text-sm font-medium leading-relaxed text-[#090B0E]/80">
              Share your current channels and goals across {loc.city} or pan-India.
            </p>
          </div>
          <div className="rounded-[16px] bg-white p-6 shadow-xl sm:p-8 lg:col-span-7">
            <LeadCaptureForm
              sourceLabel={`City Page: ${loc.city}`}
              defaultCountry="India"
              defaultCity={loc.city}
              submitLabel={`Request ${loc.city} Consultation`}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
