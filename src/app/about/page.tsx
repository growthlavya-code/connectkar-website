import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ShieldCheck, Cpu, Target, Globe2 } from "lucide-react";
import { buildBreadcrumbJsonLd, buildMetadata, getSiteSettings } from "@/lib/seo";
import { assetPath } from "@/lib/visuals";
import { JsonLd } from "@/components/JsonLd";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { LimeCtaBand } from "@/components/LimeCtaBand";
import { SeoxSparkIcon } from "@/components/BrandMark";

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

  const pillars = [
    {
      idx: "01",
      title: "Pipeline Over Vanity",
      tagline: "Revenue-grade marketing systems.",
      img: "/images/performance-studio.jpg",
      alt: "Precision lighting podiums representing measurable pipeline growth",
      icon: Target,
    },
    {
      idx: "02",
      title: "Human Craft + Governed AI",
      tagline: "Senior strategy backed by safe AI workflows.",
      img: "/images/ai-agents.jpg",
      alt: "Sculptural obsidian nodes representing governed AI marketing systems",
      icon: Cpu,
    },
    {
      idx: "03",
      title: "Radical Honesty",
      tagline: "Zero fake offices, zero fabricated rankings.",
      img: "/images/brand-identity.jpg",
      alt: "Minimalist brand guidelines book representing transparent standards",
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="bg-white text-[#090B0E]">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow={`About ${settings.brandName}`}
        title={settings.positioning}
        subtitle="India-based AI-led marketing, creative, and growth engineering built for real commercial pipeline."
        image="/images/hero-studio.jpg"
        imageAlt="ConnectKar creative strategy and growth workspace"
        metaPills={["India + Global Delivery", "100% Client-Owned Code & Data", "AI-Native Agency"]}
        primaryCta={{ label: "Book a Strategy Call", href: "/book-consultation" }}
        secondaryCta={{ label: "Explore 24 Services", href: "/services" }}
      />

      {/* 3 Visual Operating Principles */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#090B0E]">
                <SeoxSparkIcon className="h-3.5 w-3.5 text-[#BD3F3D]" />
                How We Operate
              </span>
              <h2 className="mt-2 text-3xl font-bold tracking-[-0.03em] text-[#090B0E] sm:text-4xl">
                Three Standards. Zero Compromises.
              </h2>
            </div>
            <Link href="/work" className="seox-btn-dark px-5 py-2.5 text-sm">
              See Our Work
              <ArrowUpRight className="h-4 w-4 text-[#ADFF1C]" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {pillars.map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.idx}
                  className="seox-card-hover group relative overflow-hidden rounded-[14px] bg-[#090B0E] text-white"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden">
                    <Image
                      src={assetPath(p.img)}
                      alt={p.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#090B0E] via-[#090B0E]/45 to-transparent" />
                    <div className="absolute left-4 top-4 flex items-center gap-2">
                      <span className="rounded-full bg-[#ADFF1C] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#090B0E]">
                        {p.idx}
                      </span>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-black/50 text-[#ADFF1C] backdrop-blur-sm">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold tracking-[-0.02em] text-white">{p.title}</h3>
                    <p className="mt-2 text-sm text-white/75">{p.tagline}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Delivery Model Visual Split */}
      <section className="bg-[#F4F4F4] py-16 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid items-center gap-8 overflow-hidden rounded-[16px] bg-[#090B0E] p-6 text-white sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[#ADFF1C]">
                <Globe2 className="h-3.5 w-3.5" />
                Remote &amp; Hybrid Delivery
              </span>
              <h2 className="mt-4 text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
                Built in India. Structured for Global Time Zones.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/75">
                {settings.serviceDeliverySummary}
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {["Mumbai", "Bengaluru", "Chennai", "Delhi NCR", "US / UK / UAE / SG"].map((m) => (
                  <span
                    key={m}
                    className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-white/85"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[12px] border border-white/15">
                <Image
                  src={assetPath("/images/india-global.jpg")}
                  alt="Contemporary Indian architecture representing national and international delivery"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <LimeCtaBand
        title="Ready To Build With ConnectKar?"
        subtitle="Talk directly with our strategy and AI engineering leads."
        primaryLabel="Book a Strategy Call"
        primaryHref="/book-consultation"
        secondaryLabel="Request a Proposal"
        secondaryHref="/request-proposal"
      />
    </div>
  );
}
