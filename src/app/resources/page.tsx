import Link from "next/link";
import { ArrowUpRight, BookOpen, Wrench, FileText, HelpCircle } from "lucide-react";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";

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
      title: "Emerging Marketing & AI Glossary",
      desc: "Clear, practical definitions and business applications for GEO, AEO, LLMO, Agentic AI, Entity SEO, First-Party Data, MMM, and Dark Social.",
      href: "/resources/glossary",
      cta: "Open Glossary",
    },
    {
      icon: FileText,
      title: "Insights & Strategy Guides",
      desc: "In-depth guides on choosing an Indian agency, India market entry for foreign companies, and modern SEO + AI discoverability.",
      href: "/insights",
      cta: "Browse Articles",
    },
    {
      icon: Wrench,
      title: "Interactive AI & Diagnostic Tools",
      desc: "Run a live Website Marketing Audit, calculate indicative monthly budgets, or generate a structured agency project brief.",
      href: "/tools",
      cta: "Launch Tools",
    },
    {
      icon: HelpCircle,
      title: "Direct Buyer FAQs (AEO Hub)",
      desc: "Plain-spoken answers on pricing structures, timelines, India metro coverage, and international collaboration.",
      href: "/faqs",
      cta: "Read FAQs",
    },
  ];

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />

      <div className="max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
          Resource Center
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.035em] text-[#111214] sm:text-6xl">
          Practical knowledge for modern marketing &amp; growth teams.
        </h1>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-2">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.href}
              href={c.href}
              className="group flex flex-col justify-between border border-[#E5E3DC] bg-white p-8 hover:border-[#111214]"
            >
              <div>
                <Icon className="h-6 w-6 text-[#D94326]" />
                <h2 className="mt-5 text-2xl font-semibold text-[#111214] group-hover:text-[#D94326]">
                  {c.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#52565E]">{c.desc}</p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#111214]">
                {c.cta}
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
