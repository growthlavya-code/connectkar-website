import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { assetPath, getVisualForIndustry } from "@/lib/visuals";
import { JsonLd } from "@/components/JsonLd";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { LimeCtaBand } from "@/components/LimeCtaBand";

export const revalidate = 600;

export async function generateMetadata() {
  return buildMetadata({
    title: "Industries We Serve | ConnectKar",
    description:
      "ConnectKar delivers specialized marketing, branding, technical SEO, and AI growth strategies across B2B SaaS, D2C Retail, FinTech, Healthcare, Education, and Real Estate.",
    path: "/industries",
  });
}

export default async function IndustriesPage() {
  const industries = await prisma.industry.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
  });

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Industries We Serve", path: "/industries" },
  ];

  return (
    <div className="bg-white text-[#090B0E]">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow="Sector Expertise"
        badge={`${industries.length} Industries`}
        title="Tailored AI Growth Architecture For Your Sector."
        subtitle="Specialized acquisition funnels, entity SEO, and creative systems built around how your buyers evaluate and purchase."
        image="/images/performance-studio.jpg"
        imageAlt="ConnectKar sector-focused marketing and growth systems"
        primaryCta={{ label: "Book a Strategy Call", href: "/book-consultation" }}
        secondaryCta={{ label: "Explore 24 Services", href: "/services" }}
      />

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {industries.map((ind, idx) => {
              const visual = getVisualForIndustry(ind.slug);
              return (
                <Link
                  key={ind.id}
                  href={`/industries/${ind.slug}`}
                  className="seox-card-hover group flex flex-col overflow-hidden rounded-[16px] bg-[#090B0E] text-white"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <Image
                      src={assetPath(visual.src)}
                      alt={visual.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#090B0E] via-[#090B0E]/45 to-transparent" />
                    <span className="absolute left-4 top-4 rounded-full bg-[#ADFF1C] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#090B0E]">
                      0{idx + 1}
                    </span>
                    <span className="absolute bottom-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#090B0E] transition-colors group-hover:bg-[#ADFF1C]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="p-6">
                    <h2 className="text-xl font-bold tracking-[-0.02em] text-white group-hover:text-[#ADFF1C]">
                      {ind.name}
                    </h2>
                    <p className="mt-2 line-clamp-2 text-sm text-white/75">{ind.intro}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <LimeCtaBand
        title="Operating In A Specialized B2B Or D2C Niche?"
        subtitle="We customize AI search, creative, and pipeline systems to your exact buyer journey."
        primaryLabel="Book a Strategy Call"
        primaryHref="/book-consultation"
        secondaryLabel="Generate Project Brief"
        secondaryHref="/tools/brief-generator"
      />
    </div>
  );
}
