import Link from "next/link";
import { ArrowUpRight, Globe2, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";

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

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />

      <div className="grid gap-10 border-b border-[#E5E7EB] pb-14 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#0F4C45]">
            Global Partnerships &amp; Outsourcing
          </p>
          <h1 className="mt-4 text-4xl font-semibold leading-[1.06] tracking-[-0.035em] text-[#090B0E] sm:text-6xl">
            An India-based strategic marketing &amp; web partner engineered for global teams.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[#3D4C5E]">
            Whether you are an overseas company scaling SEO, AI search visibility, paid media, and
            Next.js platforms—or a foreign brand preparing to enter the Indian market—ConnectKar
            delivers executive-grade communication, predictable time-zone overlap, and full client
            ownership.
          </p>
        </div>
        <div className="border border-[#E5E7EB] bg-[#090B0E] p-7 text-[#F4F4F4] lg:col-span-4">
          <p className="font-mono text-xs uppercase tracking-wider text-[#BD3F3D]">
            Entering India?
          </p>
          <h2 className="mt-2 text-xl font-semibold">
            India Market Entry Marketing for Foreign Brands
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#B6BAC2]">
            Localize brand messaging, validate metro demand across Mumbai, Bengaluru, and Chennai,
            and deploy digital acquisition before heavy fixed expansion.
          </p>
          <Link
            href="/services/india-market-entry-marketing"
            className="mt-6 inline-flex items-center gap-1.5 bg-[#ADFF1C] text-[#090B0E] px-5 py-2.5 text-sm font-medium  hover:bg-[#C6FF63]"
          >
            Explore India Market Entry
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {markets.map((m) => (
          <Link
            key={m.id}
            href={`/international/${m.slug}`}
            className="group flex flex-col justify-between border border-[#E5E7EB] bg-white p-7 transition-colors hover:border-[#090B0E]"
          >
            <div>
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
                <span className="inline-flex items-center gap-1.5 text-[#0F4C45]">
                  <Globe2 className="h-3.5 w-3.5" />
                  {m.region}
                </span>
                <span>{m.currency}</span>
              </div>
              <h2 className="mt-4 text-2xl font-semibold text-[#090B0E] group-hover:text-[#BD3F3D]">
                {m.country}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#3D4C5E]">{m.intro}</p>
              <p className="mt-4 flex items-start gap-2 text-xs text-[#64748B]">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F4C45]" />
                <span>{m.timezoneOverlap}</span>
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-[#F4F4F4] pt-4 text-xs font-semibold text-[#090B0E]">
              <span>View {m.country} Delivery Model</span>
              <ArrowUpRight className="h-4 w-4 text-[#9CA0A8] group-hover:text-[#BD3F3D]" />
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-20 grid gap-10 border-t border-[#E5E7EB] pt-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#BD3F3D]">
            International Enquiry
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-[#090B0E]">
            Schedule a cross-time-zone strategy call.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#3D4C5E]">
            Tell us your country, preferred meeting window, and whether you need ongoing growth
            execution, white-label engineering, or India market entry.
          </p>
        </div>
        <div className="lg:col-span-7">
          <LeadCaptureForm
            sourceLabel="International Hub"
            defaultCountry="United States"
            submitLabel="Request International Consultation"
          />
        </div>
      </div>
    </div>
  );
}
