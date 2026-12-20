import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";

export const revalidate = 600;

export async function generateMetadata() {
  return buildMetadata({
    title: "Our Services — Marketing, Branding, SEO & AI Growth | ConnectKar",
    description:
      "Explore ConnectKar's confirmed and pilot marketing services: brand strategy, technical SEO, AI Search Optimization (GEO & AEO), paid media, Next.js web engineering, and AI automation.",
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

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Our Services", path: "/services" },
  ];

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />

      <div className="max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#BD3F3D]">
          Capabilities &amp; Practice Areas
        </p>
        <h1 className="mt-4 text-4xl font-semibold leading-[1.06] tracking-[-0.035em] text-[#090B0E] sm:text-6xl">
          Marketing, creative, and AI systems organized around commercial outcomes.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-[#3D4C5E]">
          All services published below are managed live from ConnectKar&apos;s CMS and clearly
          labeled by delivery readiness (Confirmed vs. Pilot) so you always know what our team
          delivers in-house.
        </p>
      </div>

      <div className="mt-14 space-y-16">
        {categories
          .filter((c) => c.services.length > 0)
          .map((cat, idx) => (
            <section key={cat.id} className="border-t border-[#E5E7EB] pt-10">
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <span className="font-mono text-xs text-[#BD3F3D]">
                    {String(idx + 1).padStart(2, "0")} / {cat.pillar.replace("_", " ")}
                  </span>
                  <h2 className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-[#090B0E]">
                    {cat.name}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#3D4C5E]">{cat.description}</p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
                  {cat.services.map((svc) => (
                    <Link
                      key={svc.id}
                      href={`/services/${svc.slug}`}
                      className="group flex flex-col justify-between border border-[#E5E7EB] bg-white p-6 transition-colors hover:border-[#090B0E]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="border border-[#E5E7EB] bg-[#F4F4F4] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#3D4C5E]">
                            {svc.capabilityStatus}
                          </span>
                          <ArrowUpRight className="h-4 w-4 text-[#9CA0A8] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#BD3F3D]" />
                        </div>
                        <h3 className="mt-4 text-xl font-semibold tracking-[-0.02em] text-[#090B0E] group-hover:text-[#BD3F3D]">
                          {svc.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-[#3D4C5E]">
                          {svc.summary}
                        </p>
                      </div>
                      <span className="mt-5 font-mono text-xs text-[#090B0E] group-hover:text-[#BD3F3D]">
                        Explore deliverables →
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          ))}
      </div>
    </div>
  );
}
