import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";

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
    <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />

      <div className="max-w-3xl">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
          Industry Expertise
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.035em] text-[#111214] sm:text-6xl">
          Tailored acquisition architecture for your sector.
        </h1>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {industries.map((ind) => (
          <Link
            key={ind.id}
            href={`/industries/${ind.slug}`}
            className="group flex flex-col justify-between border border-[#E5E3DC] bg-white p-7 hover:border-[#111214]"
          >
            <div>
              <h2 className="text-2xl font-semibold text-[#111214] group-hover:text-[#D94326]">
                {ind.name}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#52565E]">{ind.intro}</p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-[#F3F1EB] pt-4 text-xs font-semibold text-[#111214]">
              <span>Explore Sector Strategy</span>
              <ArrowUpRight className="h-4 w-4 text-[#9CA0A8] group-hover:text-[#D94326]" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
