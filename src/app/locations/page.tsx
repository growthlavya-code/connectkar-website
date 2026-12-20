import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { assetPath } from "@/lib/visuals";
import { JsonLd } from "@/components/JsonLd";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { LimeCtaBand } from "@/components/LimeCtaBand";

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

  const cityImages = [
    "/images/india-global.jpg",
    "/images/ai-agents.jpg",
    "/images/geo-search.jpg",
    "/images/performance-studio.jpg",
    "/images/brand-identity.jpg",
    "/images/ai-studio.jpg",
  ];

  return (
    <div className="bg-white text-[#090B0E]">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow="India Metro Reach"
        badge={`${locations.length} Priority Markets`}
        title="Serving India's Fastest-Growing Business Hubs."
        subtitle="Dedicated remote and hybrid strategy pods for Mumbai, Bengaluru, Chennai, Delhi NCR, Hyderabad & Pune — zero fake branch claims."
        image="/images/india-global.jpg"
        imageAlt="Contemporary Indian commercial architecture representing metro markets served by ConnectKar"
        metaPills={["Mumbai", "Bengaluru", "Chennai", "Delhi NCR", "Hyderabad", "Pune"]}
        primaryCta={{ label: "Book a Strategy Call", href: "/book-consultation" }}
        secondaryCta={{ label: "International Markets", href: "/international" }}
      />

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {locations.map((loc, idx) => (
              <Link
                key={loc.id}
                href={`/locations/${loc.slug}`}
                className="seox-card-hover group flex flex-col overflow-hidden rounded-[16px] bg-[#090B0E] text-white"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <Image
                    src={assetPath(cityImages[idx % cityImages.length])}
                    alt={`ConnectKar AI-led marketing services for ${loc.city}, ${loc.state}`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090B0E] via-[#090B0E]/45 to-transparent" />
                  <div className="absolute left-4 top-4 flex items-center gap-2">
                    <span className="rounded-full bg-[#ADFF1C] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#090B0E]">
                      {loc.serviceModel}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/50 px-2.5 py-0.5 font-mono text-[10px] uppercase text-white backdrop-blur-sm">
                      <MapPin className="h-3 w-3 text-[#ADFF1C]" />
                      {loc.state}
                    </span>
                  </div>
                  <span className="absolute bottom-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#090B0E] transition-colors group-hover:bg-[#ADFF1C]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h2 className="text-2xl font-bold tracking-[-0.025em] text-white group-hover:text-[#ADFF1C]">
                      {loc.city}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-sm text-white/75">{loc.intro}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <LimeCtaBand
        title="Expanding Across Indian Metro Markets?"
        subtitle="Talk with our regional growth leads about Mumbai, Bengaluru, Chennai, or pan-India acquisition."
        primaryLabel="Book a Strategy Call"
        primaryHref="/book-consultation"
        secondaryLabel="View International Hub"
        secondaryHref="/international"
      />
    </div>
  );
}
