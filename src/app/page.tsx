import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Globe2, MapPin, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildMetadata, getSiteSettings } from "@/lib/seo";
import { safeJsonParse } from "@/lib/utils";
import { SeoxSparkIcon } from "@/components/BrandMark";
import { HeroAuditBar } from "@/components/HeroAuditBar";
import { HeroVisualStage } from "@/components/HeroVisualStage";
import { CapabilityMarquee } from "@/components/CapabilityMarquee";
import { HomeServicesInteractive } from "@/components/HomeServicesInteractive";
import { ProcessCarousel } from "@/components/ProcessCarousel";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";

export const revalidate = 300;

export async function generateMetadata() {
  const settings = await getSiteSettings();
  return buildMetadata({
    title: `${settings.brandName} | AI-Led Marketing & Lead Generation Agency`,
    description:
      "ConnectKar is India's AI-led marketing, lead generation, SEO/GEO, and automation agency helping businesses grow across Mumbai, Bengaluru, Chennai, and global markets.",
    path: "/",
  });
}

export default async function HomePage() {
  const [settings, categories, caseStudies, industries, locations, intlMarkets, testimonials, posts] =
    await Promise.all([
      getSiteSettings(),
      prisma.serviceCategory.findMany({
        where: { active: true },
        orderBy: { sortOrder: "asc" },
        include: {
          services: {
            where: { published: true },
            orderBy: { sortOrder: "asc" },
          },
        },
      }),
      prisma.caseStudy.findMany({
        where: { published: true, featured: true },
        orderBy: { createdAt: "desc" },
        take: 3,
      }),
      prisma.industry.findMany({
        where: { published: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.location.findMany({
        where: { published: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.internationalMarket.findMany({
        where: { published: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.testimonial.findMany({
        where: { approved: true, isPlaceholder: false },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.blogPost.findMany({
        where: { status: "PUBLISHED" },
        include: { author: true },
        orderBy: { publishedAt: "desc" },
        take: 4,
      }),
    ]);

  const waHref = `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    "Hello ConnectKar, I would like to discuss an AI-led marketing or lead generation project."
  )}`;

  const totalCapabilities = categories.reduce((acc, c) => acc + c.services.length, 0);

  return (
    <div className="bg-[#FFFFFF]">
      {/* 1. VISUAL-FIRST DARK HERO + INTERACTIVE STUDIO STAGE */}
      <section className="seox-dark-canvas relative overflow-hidden pb-16 pt-12 text-white lg:pb-20 lg:pt-16">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#ADFF1C] sm:text-sm">
                <SeoxSparkIcon className="h-3.5 w-3.5 text-[#ADFF1C]" />
                <span>India&apos;s AI-Led Marketing Agency</span>
              </div>

              <h1 className="mt-4 text-[2.6rem] font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-[3.5rem] lg:text-[4.1rem]">
                AI-Led Strategy.{" "}
                <span className="text-[#ADFF1C]">Growth</span> Connected.
              </h1>

              <p className="mt-4 max-w-lg text-base font-medium leading-relaxed text-white/80 sm:text-lg">
                AI lead generation, GEO/AEO search, WhatsApp agents &amp; performance creative — built in India for global growth.
              </p>

              {/* Inline Website Audit Bar */}
              <HeroAuditBar />

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href="/book-consultation" className="seox-btn-lime px-7 py-3.5 text-sm">
                  {settings.heroPrimaryCta}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/work"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition-all hover:border-[#ADFF1C] hover:text-[#ADFF1C]"
                >
                  {settings.heroSecondaryCta}
                </Link>
              </div>

              {/* Crisp Metric Bar (Real Scope Counts Only) */}
              <div className="mt-10 grid max-w-md grid-cols-3 gap-5 border-t border-white/10 pt-6">
                <div>
                  <p className="text-3xl font-semibold text-[#ADFF1C] sm:text-4xl">
                    {totalCapabilities}
                  </p>
                  <p className="mt-1 text-xs text-white/65">AI &amp; Growth Services</p>
                </div>
                <div>
                  <p className="text-3xl font-semibold text-white sm:text-4xl">
                    {locations.length}+
                  </p>
                  <p className="mt-1 text-xs text-white/65">India Metros</p>
                </div>
                <div>
                  <p className="text-3xl font-semibold text-white sm:text-4xl">
                    {intlMarkets.length}
                  </p>
                  <p className="mt-1 text-xs text-white/65">Global Markets</p>
                </div>
              </div>
            </div>

            {/* Interactive Visual Reel Canvas */}
            <div className="lg:col-span-6">
              <HeroVisualStage />
            </div>
          </div>
        </div>
      </section>

      {/* 2. KINETIC CAPABILITY & MARKET MARQUEE */}
      <CapabilityMarquee />

      {/* 3. GRAPHICAL SERVICES SHOWCASE (#F4F4F4 — 60% VISUAL CARDS) */}
      <section className="bg-[#F4F4F4] py-16 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#090B0E]">
                <SeoxSparkIcon className="h-3.5 w-3.5 text-[#090B0E]" />
                <span>What We Build</span>
              </div>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-[#090B0E] sm:text-5xl">
                AI-Led Growth Stack.
              </h2>
            </div>
            <Link href="/services" className="seox-btn-lime shrink-0 px-6 py-3 text-sm">
              All {totalCapabilities} Services
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <HomeServicesInteractive
            categories={categories
              .filter((c) => c.services.length > 0)
              .map((c) => ({
                id: c.id,
                slug: c.slug,
                name: c.name,
                description: c.description,
                services: c.services.map((s) => ({
                  slug: s.slug,
                  title: s.title,
                  shortTitle: s.shortTitle,
                  summary: s.summary,
                  capabilityStatus: s.capabilityStatus,
                })),
              }))}
          />
        </div>
      </section>

      {/* 4. VISUAL AGENCY PILLARS — 3 STAGGERED GRAPHICAL CARDS (#FFFFFF) */}
      <section className="bg-[#FFFFFF] py-16 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#090B0E]">
                <SeoxSparkIcon className="h-3.5 w-3.5 text-[#090B0E]" />
                <span>Why ConnectKar</span>
              </div>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-[#090B0E] sm:text-5xl">
                Human Craft. <span className="text-[#155FFF]">AI Speed.</span>
              </h2>
            </div>
            <Link href="/about" className="seox-btn-dark shrink-0 px-6 py-3 text-sm">
              About Us
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid items-end gap-6 md:grid-cols-3">
            {[
              {
                cls: "seox-dark-card-blue min-h-[270px]",
                tag: "01 / ACQUISITION",
                title: "AI Lead Engines",
                stat: "SQL-First",
                img: "/images/ai-agents.jpg",
                alt: "Obsidian glass geometric nodes for AI lead engines",
              },
              {
                cls: "seox-dark-card-crimson min-h-[300px]",
                tag: "02 / DISCOVERABILITY",
                title: "SEO + GEO + AEO",
                stat: "AI Search",
                img: "/images/geo-search.jpg",
                alt: "Optical prisms refracting light for AI search discoverability",
              },
              {
                cls: "seox-dark-card-dual min-h-[330px]",
                tag: "03 / GOVERNANCE",
                title: "100% Client Owned",
                stat: "Zero Fluff",
                img: "/images/performance-studio.jpg",
                alt: "Minimalist commercial creative studio podiums",
              },
            ].map((card) => (
              <div
                key={card.tag}
                className={`${card.cls} seox-card-hover relative flex flex-col justify-between overflow-hidden rounded-[12px] p-7 text-white`}
              >
                <Image
                  src={card.img}
                  alt={card.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover opacity-30 mix-blend-luminosity"
                />
                <div className="relative z-10">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#ADFF1C]">
                    {card.tag}
                  </span>
                  <h3 className="mt-2 text-2xl font-semibold">{card.title}</h3>
                </div>
                <p className="relative z-10 mt-10 text-right text-3xl font-bold tracking-tight text-[#ADFF1C]">
                  {card.stat}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. IMAGE-FIRST FEATURED WORK (#F4F4F4) */}
      <section className="bg-[#F4F4F4] py-16 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#090B0E]">
                <SeoxSparkIcon className="h-3.5 w-3.5 text-[#090B0E]" />
                <span>Selected Work</span>
              </div>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-[#090B0E] sm:text-5xl">
                Case Study Blueprints.
              </h2>
            </div>
            <Link href="/case-studies" className="seox-btn-lime shrink-0 px-6 py-3 text-sm">
              All Case Studies
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {caseStudies.map((cs) => {
              const deliverables = safeJsonParse<string[]>(cs.deliverablesJson, []);
              return (
                <Link
                  key={cs.id}
                  href={`/case-studies/${cs.slug}`}
                  className="seox-card-hover group relative block aspect-[4/3] overflow-hidden rounded-[12px] bg-[#090B0E]"
                >
                  <Image
                    src={cs.coverImage}
                    alt={cs.coverImageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090B0E] via-[#090B0E]/35 to-transparent" />
                  <div className="absolute left-5 right-5 top-5 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#090B0E]/80 px-3 py-1 font-mono text-[10px] uppercase text-[#ADFF1C] backdrop-blur-sm">
                      {cs.industry}
                    </span>
                    {cs.isSamplePlaceholder && (
                      <span className="rounded-full bg-amber-300 px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase text-[#090B0E]">
                        Template
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-5 left-5 right-5">
                    <h3 className="line-clamp-2 text-lg font-semibold leading-snug text-white group-hover:text-[#ADFF1C]">
                      {cs.title}
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {deliverables.slice(0, 2).map((d) => (
                        <span
                          key={d}
                          className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. VISUAL WORK PROCESS CAROUSEL (#FFFFFF) */}
      <section className="bg-[#FFFFFF] py-16 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="mx-auto max-w-xl text-center">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#090B0E]">
              <SeoxSparkIcon className="h-3.5 w-3.5 text-[#090B0E]" />
              <span>6-Stage Process</span>
            </div>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-[#090B0E] sm:text-5xl">
              From Audit To Pipeline.
            </h2>
          </div>
          <ProcessCarousel />
        </div>
      </section>

      {/* 7. GRAPHICAL INTERACTIVE AI TOOLS BENTO (#090B0E DARK BAND) */}
      <section className="seox-dark-canvas py-16 text-white lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#ADFF1C]">
                <SeoxSparkIcon className="h-3.5 w-3.5 text-[#ADFF1C]" />
                <span>Interactive AI Tools</span>
              </div>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-white sm:text-5xl">
                Try Before You Commit.
              </h2>
            </div>
            <Link href="/tools" className="seox-btn-lime shrink-0 px-6 py-3 text-sm">
              Launch All Tools
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {/* Tool 1 Graphic Card */}
            <Link
              href="/tools/website-audit"
              className="seox-card-hover group flex flex-col justify-between rounded-[12px] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm hover:border-[#ADFF1C]"
            >
              <div className="flex h-36 items-center justify-center rounded-[8px] bg-[#0D1016] p-4">
                <svg viewBox="0 0 200 100" className="h-full w-full" aria-hidden="true">
                  <circle cx="100" cy="52" r="38" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
                  <circle cx="100" cy="52" r="24" fill="none" stroke="rgba(173,255,28,0.4)" strokeWidth="2" strokeDasharray="4 4" />
                  <path d="M100 52 L130 28" stroke="#ADFF1C" strokeWidth="2.5" strokeLinecap="round" />
                  <circle cx="100" cy="52" r="5" fill="#ADFF1C" />
                  <circle cx="126" cy="31" r="3.5" fill="#155FFF" />
                  <circle cx="78" cy="64" r="3.5" fill="#BD3F3D" />
                </svg>
              </div>
              <div className="mt-5 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-white group-hover:text-[#ADFF1C]">
                    Website AI Audit
                  </h3>
                  <p className="mt-1 text-xs text-white/65">SEO, JSON-LD &amp; AI crawler scan</p>
                </div>
                <ArrowUpRight className="h-5 w-5 text-[#ADFF1C]" />
              </div>
            </Link>

            {/* Tool 2 Graphic Card */}
            <Link
              href="/tools/budget-estimator"
              className="seox-card-hover group flex flex-col justify-between rounded-[12px] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm hover:border-[#ADFF1C]"
            >
              <div className="flex h-36 items-end justify-center gap-3 rounded-[8px] bg-[#0D1016] p-6">
                <span className="h-10 w-7 rounded-t bg-white/15" />
                <span className="h-16 w-7 rounded-t bg-[#155FFF]" />
                <span className="h-24 w-7 rounded-t bg-[#ADFF1C]" />
                <span className="h-20 w-7 rounded-t bg-[#BD3F3D]" />
                <span className="h-14 w-7 rounded-t bg-white/25" />
              </div>
              <div className="mt-5 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-white group-hover:text-[#ADFF1C]">
                    Budget Estimator
                  </h3>
                  <p className="mt-1 text-xs text-white/65">Indicative INR &amp; USD scope planner</p>
                </div>
                <ArrowUpRight className="h-5 w-5 text-[#ADFF1C]" />
              </div>
            </Link>

            {/* Tool 3 Graphic Card */}
            <Link
              href="/tools/brief-generator"
              className="seox-card-hover group flex flex-col justify-between rounded-[12px] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm hover:border-[#ADFF1C]"
            >
              <div className="flex h-36 flex-col justify-center gap-2.5 rounded-[8px] bg-[#0D1016] p-6">
                <div className="h-2.5 w-1/3 rounded-full bg-[#ADFF1C]" />
                <div className="h-2 w-full rounded-full bg-white/15" />
                <div className="h-2 w-5/6 rounded-full bg-white/15" />
                <div className="mt-1 flex gap-2">
                  <span className="h-5 w-16 rounded-full bg-[#155FFF]/50" />
                  <span className="h-5 w-20 rounded-full bg-[#ADFF1C]/30" />
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-white group-hover:text-[#ADFF1C]">
                    AI Brief Generator
                  </h3>
                  <p className="mt-1 text-xs text-white/65">Structured agency brief in 60s</p>
                </div>
                <ArrowUpRight className="h-5 w-5 text-[#ADFF1C]" />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 8. VISUAL INDIA + GLOBAL REACH & INDUSTRIES (#FFFFFF) */}
      <section className="bg-[#FFFFFF] py-16 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[12px] shadow-lg">
                <Image
                  src="/images/india-global.jpg"
                  alt="Contemporary Indian commercial sandstone architecture representing India and global scale"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-[#090B0E]/85 px-4 py-3 text-xs text-white backdrop-blur-md">
                  <span className="font-semibold text-[#ADFF1C]">Remote &amp; Hybrid Delivery</span>
                  <span className="text-white/75">India • US • UK • UAE • APAC</span>
                </div>
              </div>
            </div>

            <div className="space-y-6 lg:col-span-6">
              <div>
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#090B0E]">
                  <SeoxSparkIcon className="h-3.5 w-3.5 text-[#090B0E]" />
                  <span>Markets &amp; Sectors</span>
                </div>
                <h2 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-[#090B0E] sm:text-5xl">
                  Built In India. Scaling Everywhere.
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-[10px] bg-[#F4F4F4] p-5">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#090B0E]">
                    <MapPin className="h-3.5 w-3.5 text-[#BD3F3D]" /> India Metros
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {locations.map((loc) => (
                      <Link
                        key={loc.slug}
                        href={`/locations/${loc.slug}`}
                        className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#090B0E] hover:bg-[#ADFF1C]"
                      >
                        {loc.city}
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="rounded-[10px] bg-[#F4F4F4] p-5">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#090B0E]">
                    <Globe2 className="h-3.5 w-3.5 text-[#155FFF]" /> Global Markets
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {intlMarkets.map((m) => (
                      <Link
                        key={m.slug}
                        href={`/international/${m.slug}`}
                        className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#090B0E] hover:bg-[#ADFF1C]"
                      >
                        {m.country}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              {/* Compact Industry Chips */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {industries.map((ind) => (
                  <Link
                    key={ind.slug}
                    href={`/industries/${ind.slug}`}
                    className="rounded-full border border-[#E5E7EB] px-3.5 py-1.5 text-xs font-medium text-[#3D4C5E] hover:border-[#090B0E] hover:text-[#090B0E]"
                  >
                    {ind.name}
                  </Link>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/services/india-market-entry-marketing"
                  className="seox-btn-lime px-6 py-3 text-sm"
                >
                  India Market Entry
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link href="/international" className="seox-btn-dark px-6 py-3 text-sm">
                  Global Hub
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. VISUAL INSIGHTS & AUTHENTIC PROOF (#F4F4F4) */}
      <section className="bg-[#F4F4F4] py-16 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#090B0E]">
                <SeoxSparkIcon className="h-3.5 w-3.5 text-[#090B0E]" />
                <span>Insights &amp; Glossary</span>
              </div>
              <h2 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-[#090B0E] sm:text-5xl">
                Playbooks Without Fluff.
              </h2>
            </div>
            <div className="flex gap-2.5">
              <Link href="/resources/glossary" className="seox-btn-dark px-5 py-2.5 text-xs">
                AI Glossary
              </Link>
              <Link href="/insights" className="seox-btn-lime px-5 py-2.5 text-xs">
                All Articles ↗
              </Link>
            </div>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/insights/${post.slug}`}
                className="seox-card-hover group flex flex-col overflow-hidden rounded-[12px] bg-white"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <Image
                    src={post.coverImage}
                    alt={post.coverImageAlt}
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-[#090B0E]/80 px-2.5 py-0.5 font-mono text-[10px] text-[#ADFF1C]">
                    {post.category}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <h3 className="line-clamp-2 text-base font-semibold leading-snug text-[#090B0E] group-hover:text-[#BD3F3D]">
                    {post.title}
                  </h3>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#3D4C5E] group-hover:text-[#090B0E]">
                    {post.readingTime} min read <ArrowUpRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Compact Verified Testimonial Bar (Only Approved Quotes, Zero Fake Reviews) */}
          <div className="mt-10 rounded-[12px] bg-[#090B0E] p-6 text-white sm:p-8">
            {testimonials.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-3">
                {testimonials.slice(0, 3).map((t) => (
                  <blockquote key={t.id} className="border-l-2 border-[#ADFF1C] pl-4 text-sm">
                    <p className="text-white/90">&ldquo;{t.quote}&rdquo;</p>
                    <footer className="mt-2 text-xs text-[#ADFF1C]">
                      {t.authorName} • {t.company}
                    </footer>
                  </blockquote>
                ))}
              </div>
            ) : (
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3.5">
                  <ShieldCheck className="h-6 w-6 shrink-0 text-[#ADFF1C]" />
                  <p className="text-sm font-medium text-white/90">
                    Zero fabricated testimonials. Verified client endorsements publish live from Admin approval.
                  </p>
                </div>
                <Link
                  href="/book-consultation"
                  className="seox-btn-lime shrink-0 px-5 py-2.5 text-xs"
                >
                  Request References ↗
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 10. FULL-BLEED HIGH-CONTRAST ELECTRIC LIME CONVERSION BAND + COMPACT FORM */}
      <section className="bg-[#ADFF1C] py-16 text-[#090B0E] lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#090B0E]/75">
                Start Now
              </p>
              <h2 className="mt-3 text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-[#090B0E] sm:text-5xl">
                {settings.conversionHeadline}
              </h2>
              <p className="mt-4 text-base font-medium text-[#090B0E]/80">
                Direct senior strategy call. Zero scripted sales fluff.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/book-consultation"
                  className="inline-flex items-center gap-2 rounded-full bg-[#090B0E] px-6 py-3.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-black"
                >
                  Book Strategy Call
                  <ArrowUpRight className="h-4 w-4 text-[#ADFF1C]" />
                </Link>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border-2 border-[#090B0E] px-6 py-3.5 text-sm font-semibold text-[#090B0E] transition-all hover:bg-[#090B0E] hover:text-white"
                >
                  WhatsApp Direct
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <LeadCaptureForm
                sourceLabel="Homepage Conversion Section"
                compact
                submitLabel="Send Enquiry"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
