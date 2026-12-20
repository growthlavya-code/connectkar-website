import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Wrench, FileText, HelpCircle } from "lucide-react";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { assetPath } from "@/lib/visuals";
import { JsonLd } from "@/components/JsonLd";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { LimeCtaBand } from "@/components/LimeCtaBand";

export const revalidate = 600;

export async function generateMetadata() {
  return buildMetadata({
    title: "Marketing Resources, Glossary & Interactive Tools | ConnectKar",
    description:
      "Access ConnectKar's Emerging Marketing Glossary (GEO, AEO, LLMO, Agentic AI), original strategy guides, FAQs, and interactive audit & budgeting tools.",
    path: "/resources",
  });
}

export default function ResourcesHubPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Resources", path: "/resources" },
  ];

  const cards = [
    {
      icon: BookOpen,
      tag: "10+ Definitions",
      title: "Emerging Marketing & AI Glossary",
      desc: "GEO, AEO, LLMO, Agentic AI, Entity SEO, First-Party Data, MMM & Dark Social.",
      href: "/resources/glossary",
      img: "/images/geo-search.jpg",
      alt: "Optical lenses representing AI search and marketing glossary clarity",
    },
    {
      icon: FileText,
      tag: "Editorial Hub",
      title: "Insights & Strategy Guides",
      desc: "Playbooks on Indian agency selection, India market entry, and AI discoverability.",
      href: "/insights",
      img: "/images/brand-identity.jpg",
      alt: "Minimalist strategy cards representing editorial guides",
    },
    {
      icon: Wrench,
      tag: "Live Diagnostics",
      title: "Interactive AI & Audit Tools",
      desc: "Website Marketing Audit, Budget Estimator & AI Project Brief Generator.",
      href: "/tools",
      img: "/images/ai-agents.jpg",
      alt: "Sculptural obsidian nodes representing interactive AI tools",
    },
    {
      icon: HelpCircle,
      tag: "AEO Answer Hub",
      title: "Direct Buyer FAQs",
      desc: "Plain-spoken answers on pricing, timelines, metro reach & overseas delivery.",
      href: "/faqs",
      img: "/images/hero-studio.jpg",
      alt: "Sunlit strategy studio representing direct agency answers",
    },
  ];

  return (
    <div className="bg-white text-[#090B0E]">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow="Resource Center"
        badge="Knowledge + Tools"
        title="Practical Knowledge & Live Diagnostics."
        subtitle="Explore our AI search glossary, strategy guides, buyer FAQs, and interactive planning tools."
        image="/images/geo-search.jpg"
        imageAlt="ConnectKar marketing resources and AI search hub"
        primaryCta={{ label: "Run Free Website Audit", href: "/tools/website-audit" }}
        secondaryCta={{ label: "Browse AI Glossary", href: "/resources/glossary" }}
      />

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            {cards.map((c) => {
              const Icon = c.icon;
              return (
                <Link
                  key={c.href}
                  href={c.href}
                  className="seox-card-hover group relative flex flex-col overflow-hidden rounded-[16px] bg-[#090B0E] text-white"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden">
                    <Image
                      src={assetPath(c.img)}
                      alt={c.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#090B0E] via-[#090B0E]/45 to-transparent" />
                    <div className="absolute left-4 top-4 flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ADFF1C] text-[#090B0E]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="rounded-full border border-white/20 bg-black/50 px-3 py-1 font-mono text-[10px] uppercase text-white backdrop-blur-sm">
                        {c.tag}
                      </span>
                    </div>
                    <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#090B0E] transition-colors group-hover:bg-[#ADFF1C]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="p-6">
                    <h2 className="text-2xl font-bold tracking-[-0.02em] text-white group-hover:text-[#ADFF1C]">
                      {c.title}
                    </h2>
                    <p className="mt-2 text-sm text-white/75">{c.desc}</p>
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
