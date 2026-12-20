import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { assetPath, getVisualForService } from "@/lib/visuals";
import { JsonLd } from "@/components/JsonLd";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { LimeCtaBand } from "@/components/LimeCtaBand";
import { SeoxSparkIcon } from "@/components/BrandMark";

export const revalidate = 600;

export async function generateMetadata() {
  return buildMetadata({
    title: "AI-Led Marketing, SEO, GEO & Automation Services | ConnectKar",
    description:
      "Explore ConnectKar's 24 AI-led marketing, B2B lead generation, GEO/AEO, AI agent automation, WhatsApp chatbot, CRO, and Next.js engineering services.",
    path: "/services",
  });
}

export default async function ServicesPage() {
  const categories = await prisma.serviceCategory.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
    include: {
      services: {
        where: { published: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  const activeCategories = categories.filter((c) => c.services.length > 0);
  const totalServices = activeCategories.reduce((sum, c) => sum + c.services.length, 0);

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Our Services", path: "/services" },
  ];

  return (
    <div className="bg-white text-[#090B0E]">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow="AI-Led Capabilities"
        badge={`${totalServices} Live Services`}
        title="AI-Led Marketing, Automation & Growth Systems."
        subtitle="Every service is CMS-managed and clearly labeled Confirmed or Pilot — built for qualified pipeline."
        image="/images/ai-agents.jpg"
        imageAlt="ConnectKar AI-led marketing and automation architecture"
        metaPills={activeCategories.slice(0, 4).map((c) => c.name)}
        primaryCta={{ label: "Book a Strategy Call", href: "/book-consultation" }}
        secondaryCta={{ label: "Estimate Budget", href: "/tools/budget-estimator" }}
      />

      {/* Quick Pillar Jump Strip */}
      <div className="sticky top-[73px] z-20 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1320px] items-center gap-2 overflow-x-auto px-5 py-3 sm:px-8">
          {activeCategories.map((cat, idx) => (
            <a
              key={cat.id}
              href={`#${cat.slug}`}
              className="shrink-0 rounded-full border border-[#E5E7EB] bg-[#F4F4F4] px-3.5 py-1.5 text-xs font-semibold text-[#090B0E] transition-colors hover:border-[#090B0E] hover:bg-[#ADFF1C]"
            >
              <span className="mr-1.5 font-mono text-[10px] opacity-60">
                {String(idx + 1).padStart(2, "0")}
              </span>
              {cat.name}
            </a>
          ))}
        </div>
      </div>

      {/* Visual Service Pillars */}
      <div>
        {activeCategories.map((cat, idx) => {
          const isTinted = idx % 2 === 1;
          return (
            <section
              key={cat.id}
              id={cat.slug}
              className={`scroll-mt-32 py-14 lg:py-20 ${isTinted ? "bg-[#F4F4F4]" : "bg-white"}`}
            >
              <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
                <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-6 md:flex-row md:items-end">
                  <div>
                    <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#BD3F3D]">
                      <SeoxSparkIcon className="h-3.5 w-3.5" />
                      {String(idx + 1).padStart(2, "0")} / {cat.pillar.replace(/_/g, " ")}
                    </span>
                    <h2 className="mt-2 text-2xl font-bold tracking-[-0.03em] text-[#090B0E] sm:text-4xl">
                      {cat.name}
                    </h2>
                  </div>
                  <p className="max-w-md text-sm text-[#4B5563]">{cat.description}</p>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {cat.services.map((svc) => {
                    const visual = getVisualForService(svc.slug);
                    return (
                      <Link
                        key={svc.id}
                        href={`/services/${svc.slug}`}
                        className="seox-card-hover group flex flex-col overflow-hidden rounded-[14px] border border-[#E5E7EB] bg-white"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#090B0E]">
                          <Image
                            src={assetPath(visual.src)}
                            alt={visual.alt}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#090B0E]/80 via-[#090B0E]/20 to-transparent" />
                          <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
                            <span
                              className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                                svc.capabilityStatus === "CONFIRMED"
                                  ? "bg-[#ADFF1C] text-[#090B0E]"
                                  : "bg-white/90 text-[#090B0E]"
                              }`}
                            >
                              {svc.capabilityStatus}
                            </span>
                          </div>
                          <span className="absolute bottom-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#090B0E] transition-colors group-hover:bg-[#ADFF1C]">
                            <ArrowUpRight className="h-4 w-4" />
                          </span>
                        </div>
                        <div className="flex flex-1 flex-col justify-between p-5">
                          <div>
                            <h3 className="text-lg font-bold tracking-[-0.02em] text-[#090B0E] group-hover:text-[#BD3F3D]">
                              {svc.title}
                            </h3>
                            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#4B5563]">
                              {svc.summary}
                            </p>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <LimeCtaBand
        title="Not Sure Which AI & Growth Pillar Fits First?"
        subtitle="Run our free website audit or book a 20-minute scoping session."
        primaryLabel="Run Free Website Audit"
        primaryHref="/tools/website-audit"
        secondaryLabel="Book a Strategy Call"
        secondaryHref="/book-consultation"
      />
    </div>
  );
}
