import Link from "next/link";
import { ArrowUpRight, SearchCheck, Calculator, FileSpreadsheet, Sparkles } from "lucide-react";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";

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
      badge: "Automated + Manual Distinction",
      title: "Website Marketing & AI Search Audit",
      desc: "Inspect any public website URL for title/meta hygiene, H1 hierarchy, canonicals, JSON-LD schema, image ALT coverage, security headers, and robots.txt AI crawler accessibility.",
      href: "/tools/website-audit",
      cta: "Run Website Audit",
    },
    {
      icon: Calculator,
      badge: "INR & USD • Indicative Only",
      title: "Marketing Budget Estimator",
      desc: "Select your target market, required services, and campaign duration to view indicative monthly ranges driven by ConnectKar's admin-approved pricing rules.",
      href: "/tools/budget-estimator",
      cta: "Open Budget Estimator",
    },
    {
      icon: FileSpreadsheet,
      badge: "CRM-Connected Brief",
      title: "AI Project Brief Generator",
      desc: "Compile your business goals, markets, KPIs, and deliverables into an executive project brief you can copy internally or submit to ConnectKar with one click.",
      href: "/tools/brief-generator",
      cta: "Generate Project Brief",
    },
  ];

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />

      <div className="max-w-3xl">
        <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-[#0F4C45]">
          <Sparkles className="h-3.5 w-3.5" />
          AI-Enabled Website Experience
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.035em] text-[#090B0E] sm:text-6xl">
          Practical planning tools before you commit a rupee or dollar.
        </h1>
        <p className="mt-4 text-base text-[#3D4C5E]">
          Every interactive tool below clearly distinguishes automated observations from human
          strategy review and never invents unverified guarantees.
        </p>
      </div>

      <div className="mt-14 grid gap-6 lg:grid-cols-3">
        {tools.map((t) => {
          const Icon = t.icon;
          return (
            <Link
              key={t.href}
              href={t.href}
              className="group flex flex-col justify-between border border-[#E5E7EB] bg-white p-8 hover:border-[#090B0E]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <Icon className="h-6 w-6 text-[#BD3F3D]" />
                  <span className="border border-[#E5E7EB] bg-[#F4F4F4] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#3D4C5E]">
                    {t.badge}
                  </span>
                </div>
                <h2 className="mt-6 text-2xl font-semibold text-[#090B0E] group-hover:text-[#BD3F3D]">
                  {t.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#3D4C5E]">{t.desc}</p>
              </div>
              <span className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-[#090B0E]">
                {t.cta}
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
