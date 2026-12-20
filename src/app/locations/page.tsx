import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";

export const revalidate = 600;

export async function generateMetadata() {
  return buildMetadata({
    title: "Locations We Serve Across India | ConnectKar",
    description:
      "ConnectKar partners with businesses in Mumbai, Bengaluru, Chennai, Delhi NCR, Hyderabad, Pune, and emerging Indian cities through structured remote and hybrid delivery.",
    path: "/locations",
  });
}

export default async function LocationsPage() {
  const locations = await prisma.location.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
  });

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Locations We Serve", path: "/locations" },
  ];

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />

      <div className="max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
          India Metro &amp; Regional Reach
        </p>
        <h1 className="mt-4 text-4xl font-semibold leading-[1.06] tracking-[-0.035em] text-[#111214] sm:text-6xl">
          Serving priority Indian growth markets with transparent remote &amp; hybrid delivery.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-[#52565E]">
          We publish dedicated city pages only for markets where we genuinely support businesses
          with original local insight—never fictional branch addresses or duplicate doorway pages.
        </p>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {locations.map((loc) => (
          <Link
            key={loc.id}
            href={`/locations/${loc.slug}`}
            className="group flex flex-col justify-between border border-[#E5E3DC] bg-white p-7 transition-colors hover:border-[#111214]"
          >
            <div>
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[#767B84]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#D94326]" />
                  {loc.state}
                </span>
                <span className="border border-[#E5E3DC] bg-[#FAF9F6] px-2 py-0.5 text-[#111214]">
                  {loc.serviceModel}
                </span>
              </div>
              <h2 className="mt-4 text-2xl font-semibold tracking-[-0.025em] text-[#111214] group-hover:text-[#D94326]">
                {loc.city}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#52565E]">{loc.intro}</p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-[#F3F1EB] pt-4 text-xs font-semibold text-[#111214]">
              <span>Explore {loc.city} Services</span>
              <ArrowUpRight className="h-4 w-4 text-[#9CA0A8] group-hover:text-[#D94326]" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
