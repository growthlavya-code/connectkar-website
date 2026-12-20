import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, SearchCheck, Calculator, FileSpreadsheet } from "lucide-react";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { assetPath } from "@/lib/visuals";
import { JsonLd } from "@/components/JsonLd";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { LimeCtaBand } from "@/components/LimeCtaBand";

export const revalidate = 600;

export async function generateMetadata() {
  return buildMetadata({
    title: "Interactive AI Marketing Tools — Audit, Budget & Brief | ConnectKar",
    description:
      "Run a live Website Marketing & AI Search Audit, estimate indicative INR/USD marketing budgets, or generate a structured project brief with ConnectKar.",
    path: "/tools",
  });
}

export default function ToolsHubPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "AI Tools", path: "/tools" },
  ];

  const tools = [
    {
      icon: SearchCheck,
      badge: "Live Scanner",
      title: "Website Marketing & AI Search Audit",
      desc: "Inspect metadata, H1 hierarchy, JSON-LD, ALT coverage, headers & AI crawler robots.txt.",
      href: "/tools/website-audit",
      cta: "Run Website Audit",
      img: "/images/geo-search.jpg",
      alt: "Precision optical lenses representing technical SEO and AI search diagnostics",
    },
    {
      icon: Calculator,
      badge: "INR & USD Ranges",
      title: "Marketing Budget Estimator",
      desc: "Calculate indicative monthly retainers across AI marketing, SEO, ads & Next.js.",
      href: "/tools/budget-estimator",
      cta: "Open Budget Estimator",
      img: "/images/performance-studio.jpg",
      alt: "Minimalist architectural podiums representing transparent marketing budget planning",
    },
    {
      icon: FileSpreadsheet,
      badge: "CRM-Connected",
      title: "AI Project Brief Generator",
      desc: "Turn goals, markets & deliverables into an executive brief ready for submission.",
      href: "/tools/brief-generator",
      cta: "Generate Project Brief",
      img: "/images/ai-agents.jpg",
      alt: "Sculptural obsidian glass nodes representing structured AI discovery",
    },
  ];

  return (
    <div className="bg-white text-[#090B0E]">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow="AI-Enabled Interactive Tools"
        badge="3 Free Diagnostics"
        title="Plan & Audit Before You Spend A Single Rupee."
        subtitle="Honest diagnostics separating automated checks from human strategy review."
        image="/images/ai-agents.jpg"
        imageAlt="ConnectKar interactive AI marketing tools suite"
        primaryCta={{ label: "Run Free Website Audit", href: "/tools/website-audit" }}
        secondaryCta={{ label: "Estimate Budget", href: "/tools/budget-estimator" }}
      />

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid gap-6 lg:grid-cols-3">
            {tools.map((t) => {
              const Icon = t.icon;
              return (
                <Link
                  key={t.href}
                  href={t.href}
                  className="seox-card-hover group flex flex-col overflow-hidden rounded-[16px] bg-[#090B0E] text-white"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <Image
                      src={assetPath(t.img)}
                      alt={t.alt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#090B0E] via-[#090B0E]/45 to-transparent" />
                    <div className="absolute left-4 top-4 flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ADFF1C] text-[#090B0E]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="rounded-full border border-white/25 bg-black/50 px-2.5 py-0.5 font-mono text-[10px] uppercase text-white backdrop-blur-sm">
                        {t.badge}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <h2 className="text-xl font-bold tracking-[-0.02em] text-white group-hover:text-[#ADFF1C]">
                        {t.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-white/75">{t.desc}</p>
                    </div>
                    <span className="mt-6 inline-flex items-center justify-between border-t border-white/10 pt-4 text-sm font-semibold text-[#ADFF1C]">
                      {t.cta}
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <LimeCtaBand />
    </div>
  );
}
