import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { buildBreadcrumbJsonLd, buildMetadata, getSiteSettings } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";

export const revalidate = 3600;

export async function generateMetadata() {
  return buildMetadata({
    title: "About ConnectKar | Strategy-Led Marketing & AI Growth Agency in India",
    description:
      "Learn how ConnectKar connects business strategy, original creative direction, technical SEO, and governed AI automation for companies across India and global markets.",
    path: "/about",
  });
}

export default async function AboutPage() {
  const settings = await getSiteSettings();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "About ConnectKar", path: "/about" },
  ];

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />

      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#BD3F3D]">
            About {settings.brandName}
          </p>
          <h1 className="mt-4 text-4xl font-semibold leading-[1.06] tracking-[-0.035em] text-[#090B0E] sm:text-6xl">
            {settings.positioning}
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-[#3D4C5E]">
            ConnectKar is an India-based marketing, advertising, creative, and digital growth agency
            built for businesses that expect commercial rigor alongside strong creative craft.
          </p>
        </div>
        <div className="lg:col-span-5">
          <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#E5E7EB]">
            <Image
              src="/images/hero-studio.jpg"
              alt="ConnectKar creative strategy workspace"
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>

      <div className="mt-16 grid gap-8 border-t border-[#E5E7EB] pt-14 md:grid-cols-3">
        {[
          {
            idx: "01",
            title: "Commercial Acquisition Focus",
            body: "Every brand identity, Next.js page, SEO cluster, and paid campaign is built to generate qualified pipeline—never isolated deliverables.",
          },
          {
            idx: "02",
            title: "Human Craft + Governed AI",
            body: "We combine senior human strategy and editorial direction with safe, measurable AI search optimization and workflow automation.",
          },
          {
            idx: "03",
            title: "Verified Integrity",
            body: "We never promise guaranteed Google rankings, publish fake reviews, or claim offices we do not operate. Clients retain 100% ownership of all accounts and code.",
          },
        ].map((p) => (
          <div key={p.idx} className="border border-[#E5E7EB] bg-white p-7">
            <span className="font-mono text-xs text-[#BD3F3D]">{p.idx}</span>
            <h2 className="mt-3 text-xl font-semibold text-[#090B0E]">{p.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#3D4C5E]">{p.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-16 border border-[#E5E7EB] bg-[#090B0E] p-8 text-[#F4F4F4] sm:p-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#BD3F3D]">
              Delivery Model
            </p>
            <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">
              Remote &amp; hybrid collaboration across India and global time zones.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#B6BAC2]">
              {settings.serviceDeliverySummary}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <Link
              href="/book-consultation"
              className="inline-flex items-center gap-2 bg-[#ADFF1C] text-[#090B0E] px-6 py-3 text-sm font-medium  hover:bg-[#C6FF63]"
            >
              Book a Strategy Call
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
