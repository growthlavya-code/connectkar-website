import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Globe2, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { assetPath } from "@/lib/visuals";
import { JsonLd } from "@/components/JsonLd";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { PageHeroBanner } from "@/components/PageHeroBanner";

export const revalidate = 600;

export async function generateMetadata() {
  return buildMetadata({
    title: "International Marketing & AI Growth Services From India | ConnectKar",
    description:
      "Partner with ConnectKar from India for US, UK, UAE, Canada, Australia, and Singapore digital marketing, technical SEO, GEO/AEO, Next.js web engineering, and India market entry.",
    path: "/international",
  });
}

export default async function InternationalHubPage() {
  const markets = await prisma.internationalMarket.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
  });

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "International Services", path: "/international" },
  ];

  const marketVisuals = [
    "/images/india-global.jpg",
    "/images/ai-agents.jpg",
    "/images/performance-studio.jpg",
    "/images/geo-search.jpg",
    "/images/ai-studio.jpg",
    "/images/brand-identity.jpg",
  ];

  return (
    <div className="bg-white text-[#090B0E]">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow="Global Partnerships & Outsourcing"
        badge={`${markets.length} Overseas Regions`}
        title="India's AI-Led Marketing & Web Partner For Global Teams."
        subtitle="Structured time-zone overlap, white-label engineering, and 100% client ownership across US, UK, UAE, Canada, Australia & Singapore."
        image="/images/india-global.jpg"
        imageAlt="ConnectKar international marketing and web engineering partnership hub"
        metaPills={["USD / GBP / AED / SGD Billing", "Dedicated Overlap Hours", "100% IP Ownership"]}
        primaryCta={{ label: "Book Cross-Time-Zone Call", href: "#enquire" }}
        secondaryCta={{ label: "Entering India?", href: "/services/india-market-entry-marketing" }}
      />

      {/* Foreign Brand India Market Entry Spotlight */}
      <section className="bg-[#F4F4F4] py-12">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid items-center gap-6 rounded-[16px] bg-[#090B0E] p-7 text-white sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#ADFF1C] px-3 py-1 font-mono text-[10px] font-bold uppercase text-[#090B0E]">
                Foreign Brands Entering India
              </span>
              <h2 className="mt-4 text-2xl font-bold tracking-[-0.025em] sm:text-3xl">
                India Market Entry Marketing &amp; Localization.
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-white/75">
                Validate metro demand across Mumbai, Bengaluru, and Chennai and localize digital
                acquisition before heavy fixed expansion.
              </p>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <Link
                href="/services/india-market-entry-marketing"
                className="seox-btn-lime px-6 py-3.5 text-sm"
              >
                Explore India Entry
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Country Cards */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {markets.map((m, idx) => (
              <Link
                key={m.id}
                href={`/international/${m.slug}`}
                className="seox-card-hover group flex flex-col overflow-hidden rounded-[16px] border border-[#E5E7EB] bg-white"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#090B0E]">
                  <Image
                    src={assetPath(marketVisuals[idx % marketVisuals.length])}
                    alt={`ConnectKar AI marketing partnership for ${m.country}`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090B0E]/85 via-[#090B0E]/25 to-transparent" />
                  <div className="absolute left-4 top-4 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#ADFF1C] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#090B0E]">
                      <Globe2 className="h-3 w-3" />
                      {m.region}
                    </span>
                    <span className="rounded-full border border-white/25 bg-black/50 px-2.5 py-0.5 font-mono text-[10px] uppercase text-white">
                      {m.currency}
                    </span>
                  </div>
                  <h2 className="absolute bottom-4 left-4 text-2xl font-bold text-white group-hover:text-[#ADFF1C]">
                    {m.country}
                  </h2>
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <p className="line-clamp-2 text-sm text-[#4B5563]">{m.intro}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-[#E5E7EB] pt-4 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#3D4C5E]">
                      <Clock className="h-3.5 w-3.5 text-[#BD3F3D]" />
                      {m.timezoneOverlap}
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#090B0E]" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Electric Lime International Consultation Band */}
      <section id="enquire" className="bg-[#ADFF1C] py-16 text-[#090B0E] lg:py-20">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#090B0E] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#ADFF1C]">
              Global Strategy Desk
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-[#090B0E] sm:text-4xl">
              Book A Cross-Time-Zone Strategy Call.
            </h2>
            <p className="mt-3 text-sm font-medium leading-relaxed text-[#090B0E]/80">
              Share your country, preferred meeting window, and growth or outsourcing objectives.
            </p>
          </div>
          <div className="rounded-[16px] bg-white p-6 shadow-xl sm:p-8 lg:col-span-7">
            <LeadCaptureForm
              sourceLabel="International Hub"
              defaultCountry="United States"
              submitLabel="Request International Consultation"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
