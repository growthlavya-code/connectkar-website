import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Globe2, MapPin, ShieldCheck, Wrench, Check } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildMetadata, getSiteSettings } from "@/lib/seo";
import { safeJsonParse } from "@/lib/utils";
import { EditorialReveal } from "@/components/MotionPrimitives";
import { SeoxSparkIcon } from "@/components/BrandMark";
import { HeroAuditBar } from "@/components/HeroAuditBar";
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
    "Hello ConnectKar, I would like to discuss an AI-led marketing or lead generation engagement."
  )}`;

  const totalCapabilities = categories.reduce((acc, c) => acc + c.services.length, 0);

  return (
    <div className="bg-[#FFFFFF]">
      {/* SECTION 1: SEOX DARK TEXTURED HERO — AI-LED MARKETING AGENCY PRIORITY */}
      <section className="seox-dark-canvas relative overflow-hidden pb-20 pt-14 text-white lg:min-h-[820px] lg:pb-24 lg:pt-20">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Hero Left Column */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2.5 text-sm font-medium uppercase tracking-[0.08em] text-[#ADFF1C] sm:text-base">
                <SeoxSparkIcon className="h-4 w-4 text-[#ADFF1C]" />
                <span>India&apos;s AI-Led Marketing &amp; Lead Generation Agency</span>
              </div>

              <h1 className="mt-5 text-[2.65rem] font-semibold leading-[1.12] tracking-[-0.025em] text-white sm:text-[3.5rem] lg:text-[4rem] lg:leading-[1.14]">
                {settings.heroHeadline}
              </h1>

              <p className="mt-5 max-w-xl text-lg font-medium leading-relaxed text-white/80">
                {settings.heroSubheadline}
              </p>

              {/* Iconic SEOX Hero Website Audit Bar wired directly to /tools/website-audit */}
              <HeroAuditBar />

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Link href="/book-consultation" className="seox-btn-lime px-7 py-3.5 text-sm">
                  {settings.heroPrimaryCta}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/services/ai-lead-generation"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white transition-all hover:border-[#ADFF1C] hover:text-[#ADFF1C]"
                >
                  AI Lead Generation
                </Link>
                <Link
                  href="/work"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3.5 text-sm font-medium text-white/80 transition-all hover:border-white hover:text-white"
                >
                  {settings.heroSecondaryCta}
                </Link>
              </div>

              {/* Factual Architectural Counters (Real DB Counts — Zero Fabricated Metrics) */}
              <div className="mt-12 grid max-w-xl grid-cols-3 gap-6 border-t border-white/10 pt-8">
                <div>
                  <p className="text-3xl font-semibold tracking-tight text-[#ADFF1C] sm:text-5xl">
                    {totalCapabilities}
                  </p>
                  <p className="mt-1.5 text-xs text-white/70 sm:text-sm">AI &amp; Growth Services</p>
                </div>
                <div>
                  <p className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
                    {locations.length}+
                  </p>
                  <p className="mt-1.5 text-xs text-white/70 sm:text-sm">India Priority Metros</p>
                </div>
                <div>
                  <p className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
                    {intlMarkets.length}
                  </p>
                  <p className="mt-1.5 text-xs text-white/70 sm:text-sm">Global Client Markets</p>
                </div>
              </div>
            </div>

            {/* Hero Right Visual Frame (SEOX Circular Backdrop + Editorial Studio Photo) */}
            <div className="relative flex justify-center lg:col-span-5">
              <div className="relative w-full max-w-[460px]">
                <div className="relative aspect-square w-full overflow-hidden rounded-full border-[10px] border-white/10 bg-[#151820] shadow-2xl">
                  <Image
                    src="/images/hero-studio.jpg"
                    alt="Sunlit ConnectKar AI-led marketing and strategy studio workspace"
                    fill
                    priority
                    sizes="(max-width: 1024px) 90vw, 460px"
                    className="object-cover"
                  />
                </div>

                {/* Floating SEOX-style Accent Capability Badges */}
                <div className="absolute -right-2 top-8 rounded-full border border-white/15 bg-[#090B0E]/90 px-4 py-2.5 text-xs font-semibold text-white shadow-xl backdrop-blur-md">
                  <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#ADFF1C]" />
                  AI Agents &amp; Lead Gen
                </div>
                <div className="absolute -left-2 bottom-10 rounded-full border border-white/15 bg-white px-4 py-2.5 text-xs font-semibold text-[#090B0E] shadow-xl">
                  GEO • AEO • SEO • CRM Native
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: ABOUT CONNECTKAR (#FFFFFF + 3 STAGGERED DARK GRADIENT CARDS) */}
      <section className="bg-[#FFFFFF] py-20 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-base font-medium text-[#090B0E]">
                <SeoxSparkIcon className="h-4 w-4 text-[#090B0E]" />
                <span>Why an AI-Led Agency?</span>
              </div>
              <h2 className="mt-3 text-3xl font-semibold leading-[1.16] tracking-[-0.02em] text-[#090B0E] sm:text-[2.75rem]">
                Human Strategy Accelerated By Governed AI Systems
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-base leading-relaxed text-[#3D4C5E]">
                {settings.positioning}
              </p>
              <Link href="/services/ai-marketing-strategy" className="seox-btn-lime mt-6 px-7 py-3.5 text-sm">
                Explore AI Marketing Strategy
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* 3 Staggered Ascending-Height SEOX Dark Gradient Cards */}
          <EditorialReveal className="mt-14 grid items-end gap-6 md:grid-cols-3">
            <div className="seox-dark-card-blue seox-card-hover flex min-h-[260px] flex-col justify-between rounded-[9px] p-8 text-white">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#ADFF1C]">
                  Pillar 01
                </p>
                <h3 className="mt-3 text-2xl font-semibold">AI-Led Lead Acquisition</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-white/75">
                  Intent-mapped B2B &amp; D2C funnels, CRO landing systems, and instant WhatsApp &amp;
                  CRM lead qualification built around qualified pipeline.
                </p>
              </div>
              <p className="mt-8 text-right text-3xl font-semibold text-white/90">AI Lead Gen</p>
            </div>

            <div className="seox-dark-card-crimson seox-card-hover flex min-h-[300px] flex-col justify-between rounded-[9px] p-8 text-white">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#ADFF1C]">
                  Pillar 02
                </p>
                <h3 className="mt-3 text-2xl font-semibold">AI Search (GEO/AEO) + Agents</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-white/75">
                  Entity SEO for Google AI Overviews, ChatGPT &amp; Perplexity paired with governed AI
                  agents, RAG assistants, and automated workflows.
                </p>
              </div>
              <p className="mt-8 text-right text-3xl font-semibold text-white/90">GEO + Agents</p>
            </div>

            <div className="seox-dark-card-dual seox-card-hover flex min-h-[340px] flex-col justify-between rounded-[9px] p-8 text-white">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#ADFF1C]">
                  Pillar 03
                </p>
                <h3 className="mt-3 text-2xl font-semibold">Human Oversight &amp; 100% Ownership</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-white/75">
                  No artificial ranking guarantees, no unverified AI slop, explicit human approval
                  gates on automations, and 100% client ownership of data &amp; code.
                </p>
              </div>
              <p className="mt-8 text-right text-3xl font-semibold text-[#ADFF1C]">100% Owned</p>
            </div>
          </EditorialReveal>
        </div>
      </section>

      {/* SECTION 3: OUR SERVICES (#F4F4F4 — AI-LED FIRST + ALL 24 SERVICES) */}
      <section className="bg-[#F4F4F4] py-20 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="mb-14 grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 text-base font-medium text-[#090B0E]">
                <SeoxSparkIcon className="h-4 w-4 text-[#090B0E]" />
                <span>AI-Led Services &amp; Capabilities ({totalCapabilities})</span>
              </div>
              <h2 className="mt-3 text-3xl font-semibold leading-[1.16] tracking-[-0.02em] text-[#090B0E] sm:text-[2.75rem]">
                Full-Stack AI Marketing, Search, Automation &amp; Growth Services
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#3D4C5E]">
                Start with our priority AI marketing, lead generation, GEO/AEO, and chatbot
                automation stack—or filter across all {categories.length} strategic pillars.
              </p>
              <Link href="/services" className="seox-btn-lime mt-7 px-7 py-3.5 text-sm">
                Explore All {totalCapabilities} Services
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[9px] shadow-md">
                <Image
                  src="/images/ai-studio.jpg"
                  alt="ConnectKar creative production and digital strategy studio"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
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

      {/* SECTION 4: INDUSTRIES WE SERVE (#FFFFFF — SEOX WHY CHOOSE US SPLIT + 2x3 LIFT CARDS) */}
      <section className="bg-[#FFFFFF] py-20 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <div className="inline-flex items-center gap-2 text-base font-medium text-[#090B0E]">
                <SeoxSparkIcon className="h-4 w-4 text-[#090B0E]" />
                <span>Industries We Serve</span>
              </div>
              <h2 className="mt-3 text-3xl font-semibold leading-[1.16] tracking-[-0.02em] text-[#090B0E] sm:text-[2.75rem]">
                Sector Fluency Across B2B, Consumer &amp; Enterprise Markets
              </h2>
            </div>
            <Link href="/industries" className="seox-btn-lime shrink-0 px-7 py-3.5 text-sm">
              All Industries
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[9px]">
                <Image
                  src="/images/brand-identity.jpg"
                  alt="Tactile brand identity and commercial strategy system"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
                <div className="absolute bottom-5 left-5 right-5 rounded-[9px] bg-[#090B0E]/90 p-5 text-white backdrop-blur-md">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-[#ADFF1C]">
                    Tailored Acquisition Economics
                  </p>
                  <p className="mt-1.5 text-sm text-white/85">
                    Channel mix, compliance guardrails, and editorial tone calibrated to each
                    vertical&apos;s real buyer journey.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              {industries.slice(0, 6).map((ind, idx) => (
                <Link
                  key={ind.id}
                  href={`/industries/${ind.slug}`}
                  className="seox-card-hover group rounded-[9px] bg-[#F4F4F4] p-6 hover:bg-white"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-sm font-bold text-[#090B0E] transition-colors group-hover:bg-[#ADFF1C]">
                      {idx + 1}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[#64748B] group-hover:text-[#BD3F3D]" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-[#090B0E] group-hover:text-[#BD3F3D]">
                    {ind.name}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#3D4C5E]">{ind.intro}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: OUR WORK PROCESS (#F4F4F4 — SEOX SIGNATURE CAROUSEL) */}
      <section className="bg-[#F4F4F4] py-20 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <div className="inline-flex items-center gap-2 text-base font-medium text-[#090B0E]">
              <SeoxSparkIcon className="h-4 w-4 text-[#090B0E]" />
              <span>Our Work Process</span>
            </div>
            <h2 className="mt-3 text-3xl font-semibold leading-[1.16] tracking-[-0.02em] text-[#090B0E] sm:text-[2.75rem]">
              Simple, Transparent &amp; Built Around Real Pipeline
            </h2>
          </div>

          <ProcessCarousel />
        </div>
      </section>

      {/* SECTION 6: FEATURED WORK / CASE STUDIES (#FFFFFF) */}
      <section className="bg-[#FFFFFF] py-20 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <div className="inline-flex items-center gap-2 text-base font-medium text-[#090B0E]">
                <SeoxSparkIcon className="h-4 w-4 text-[#090B0E]" />
                <span>Featured Work &amp; Case Studies</span>
              </div>
              <h2 className="mt-3 text-3xl font-semibold leading-[1.16] tracking-[-0.02em] text-[#090B0E] sm:text-[2.75rem]">
                Structured Around Challenge, Strategy &amp; Deliverables
              </h2>
            </div>
            <Link href="/case-studies" className="seox-btn-lime shrink-0 px-7 py-3.5 text-sm">
              View All Case Studies
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {caseStudies.map((cs) => {
              const deliverables = safeJsonParse<string[]>(cs.deliverablesJson, []);
              return (
                <article
                  key={cs.id}
                  className="seox-card-hover group flex flex-col overflow-hidden rounded-[9px] bg-[#F4F4F4] hover:bg-white"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden">
                    <Image
                      src={cs.coverImage}
                      alt={cs.coverImageAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase text-[#3D4C5E]">
                      <span>{cs.industry}</span>
                      <span>•</span>
                      <span>{cs.market}</span>
                    </div>
                    {cs.isSamplePlaceholder && (
                      <span className="mt-2 inline-block w-fit rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-900">
                        Editorial Template — Pending Client Approval
                      </span>
                    )}
                    <h3 className="mt-3 text-xl font-semibold leading-snug text-[#090B0E] group-hover:text-[#BD3F3D]">
                      <Link href={`/case-studies/${cs.slug}`}>{cs.title}</Link>
                    </h3>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-[#3D4C5E]">
                      {cs.strategy}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {deliverables.slice(0, 3).map((d) => (
                        <span
                          key={d}
                          className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-[#090B0E]"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                    <Link
                      href={`/case-studies/${cs.slug}`}
                      className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#090B0E] group-hover:text-[#BD3F3D]"
                    >
                      Read Case Study
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 7: INDIA & INTERNATIONAL REACH + INTERACTIVE AI TOOLS (#F4F4F4) */}
      <section className="bg-[#F4F4F4] py-20 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 text-base font-medium text-[#090B0E]">
                <SeoxSparkIcon className="h-4 w-4 text-[#090B0E]" />
                <span>India &amp; International Reach</span>
              </div>
              <h2 className="mt-3 text-3xl font-semibold leading-[1.16] tracking-[-0.02em] text-[#090B0E] sm:text-[2.75rem]">
                Serving Priority Indian Metros &amp; Global Teams
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#3D4C5E]">
                {settings.serviceDeliverySummary}
              </p>

              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[9px] bg-white p-5">
                  <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#090B0E]">
                    <MapPin className="h-4 w-4 text-[#BD3F3D]" />
                    India Priority Cities
                  </p>
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    {locations.map((loc) => (
                      <Link
                        key={loc.slug}
                        href={`/locations/${loc.slug}`}
                        className="rounded-full bg-[#F4F4F4] px-3 py-1.5 text-xs font-medium text-[#090B0E] transition-colors hover:bg-[#ADFF1C]"
                      >
                        {loc.city}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="rounded-[9px] bg-white p-5">
                  <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#090B0E]">
                    <Globe2 className="h-4 w-4 text-[#155FFF]" />
                    International Markets
                  </p>
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    {intlMarkets.map((m) => (
                      <Link
                        key={m.slug}
                        href={`/international/${m.slug}`}
                        className="rounded-full bg-[#F4F4F4] px-3 py-1.5 text-xs font-medium text-[#090B0E] transition-colors hover:bg-[#ADFF1C]"
                      >
                        {m.country}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/services/india-market-entry-marketing"
                  className="seox-btn-lime px-6 py-3 text-sm"
                >
                  Foreign Brands Entering India
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link href="/international" className="seox-btn-dark px-6 py-3 text-sm">
                  Global Delivery Hub
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[9px] shadow-md">
                <Image
                  src="/images/india-global.jpg"
                  alt="Contemporary Indian commercial sandstone and steel architecture"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>

          {/* Interactive AI Tools Strip */}
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {[
              {
                num: "01",
                title: "Website Marketing & AI Audit",
                desc: "Inspect live metadata, JSON-LD schema, headings, ALT text & robots.txt AI crawlers.",
                href: "/tools/website-audit",
              },
              {
                num: "02",
                title: "Marketing Budget Estimator",
                desc: "Calculate indicative INR or USD monthly retainers from approved agency pricing rules.",
                href: "/tools/budget-estimator",
              },
              {
                num: "03",
                title: "AI Project Brief Generator",
                desc: "Compile goals, markets, and timelines into an executive brief ready for submission.",
                href: "/tools/brief-generator",
              },
            ].map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="seox-card-hover group rounded-[9px] bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F4F4] px-3 py-1 font-mono text-[11px] font-semibold text-[#090B0E] group-hover:bg-[#ADFF1C]">
                    <Wrench className="h-3 w-3" /> Tool {tool.num}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#64748B] group-hover:text-[#BD3F3D]" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-[#090B0E] group-hover:text-[#BD3F3D]">
                  {tool.title}
                </h3>
                <p className="mt-2 text-sm text-[#3D4C5E]">{tool.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: CLIENT TESTIMONIALS (#FFFFFF — SEOX STAGGERED CARD LAYOUT, ZERO FAKE REVIEWS) */}
      <section className="bg-[#FFFFFF] py-20 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <div className="inline-flex items-center gap-2 text-base font-medium text-[#090B0E]">
                <SeoxSparkIcon className="h-4 w-4 text-[#090B0E]" />
                <span>Client Voices</span>
              </div>
              <h2 className="mt-3 text-3xl font-semibold leading-[1.16] tracking-[-0.02em] text-[#090B0E] sm:text-[2.75rem]">
                Authentic, Verified Client Endorsements Only
              </h2>
            </div>
            <Link href="/book-consultation" className="seox-btn-lime shrink-0 px-7 py-3.5 text-sm">
              Request References
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          {testimonials.length > 0 ? (
            <div className="mt-12 space-y-5">
              {testimonials.map((t, idx) => (
                <blockquote
                  key={t.id}
                  className={`rounded-[9px] p-7 transition-all ${
                    idx === 1
                      ? "seox-dark-card-dual text-white lg:ml-10"
                      : "bg-[#F4F4F4] text-[#090B0E]"
                  }`}
                >
                  <p className="text-lg leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                  <footer className="mt-4 text-xs font-medium opacity-80">
                    {t.authorName} — {t.authorRole}
                    {t.company ? `, ${t.company}` : ""} ({t.market})
                  </footer>
                </blockquote>
              ))}
            </div>
          ) : (
            <div className="mt-12 grid items-center gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <div className="rounded-[9px] bg-[#F4F4F4] p-6">
                  <p className="text-sm font-semibold text-[#090B0E]">
                    01. Zero Fabricated Reviews Policy
                  </p>
                  <p className="mt-1.5 text-sm text-[#3D4C5E]">
                    ConnectKar never publishes invented quotes, synthetic star ratings, or
                    unapproved client logos.
                  </p>
                </div>
                <div className="seox-dark-card-dual rounded-[9px] p-7 text-white lg:ml-10">
                  <div className="flex items-start gap-3.5">
                    <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-[#ADFF1C]" />
                    <div>
                      <p className="text-base font-semibold">
                        Admin Approval-Gated Testimonials
                      </p>
                      <p className="mt-2 text-sm leading-relaxed text-white/80">
                        Approved client quotes verified inside{" "}
                        <span className="font-mono text-xs text-[#ADFF1C]">
                          Admin → Work &amp; Testimonials
                        </span>{" "}
                        render automatically in this staggered showcase.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="rounded-[9px] bg-[#F4F4F4] p-6">
                  <p className="text-sm font-semibold text-[#090B0E]">
                    03. Direct Reference Introductions
                  </p>
                  <p className="mt-1.5 text-sm text-[#3D4C5E]">
                    Evaluating an enterprise or international engagement? Request verified scope
                    walkthroughs during your discovery call.
                  </p>
                </div>
              </div>
              <div className="lg:col-span-5">
                <div className="rounded-[9px] bg-[#F4F4F4] p-8">
                  <p className="font-mono text-xs uppercase tracking-wider text-[#090B0E]">
                    What Clients Own 100%
                  </p>
                  <ul className="mt-5 space-y-3.5 text-sm font-medium text-[#090B0E]">
                    {[
                      "Google Analytics 4 & Search Console properties",
                      "Google Ads & Meta Business Manager accounts",
                      "Website Next.js codebase, CMS & domain DNS",
                      "CRM lead data, exports & first-party audiences",
                    ].map((item) => (
                      <li key={item} className="flex items-center gap-3">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#ADFF1C] text-[#090B0E]">
                          <Check className="h-3 w-3" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 9: OUR BLOG / INSIGHTS (#F4F4F4 — SEOX 2x2 CHECKERBOARD CARDS) */}
      <section className="bg-[#F4F4F4] py-20 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <div className="inline-flex items-center gap-2 text-base font-medium text-[#090B0E]">
                <SeoxSparkIcon className="h-4 w-4 text-[#090B0E]" />
                <span>Our Blog &amp; Playbooks</span>
              </div>
              <h2 className="mt-3 text-3xl font-semibold leading-[1.16] tracking-[-0.02em] text-[#090B0E] sm:text-[2.75rem]">
                Original Insights On SEO, AEO, GEO &amp; Market Growth
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/resources/glossary" className="seox-btn-dark px-6 py-3 text-sm">
                Marketing Glossary
              </Link>
              <Link href="/insights" className="seox-btn-lime px-6 py-3 text-sm">
                All Articles
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {posts.map((post, idx) => (
              <article
                key={post.id}
                className="seox-card-hover group grid overflow-hidden rounded-[9px] bg-white sm:grid-cols-12"
              >
                <div
                  className={`relative min-h-[220px] sm:col-span-5 ${
                    idx % 2 === 1 ? "sm:order-2" : ""
                  }`}
                >
                  <Image
                    src={post.coverImage}
                    alt={post.coverImageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div
                  className={`flex flex-col justify-between p-6 sm:col-span-7 ${
                    idx % 2 === 1 ? "sm:order-1" : ""
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-3 text-xs font-medium text-[#3D4C5E]">
                      <span className="rounded-full bg-[#F4F4F4] px-2.5 py-0.5 text-[#090B0E]">
                        {post.category}
                      </span>
                      <span>{post.readingTime} min read</span>
                    </div>
                    <h3 className="mt-3 text-xl font-semibold leading-snug text-[#090B0E] group-hover:text-[#BD3F3D]">
                      <Link href={`/insights/${post.slug}`}>{post.title}</Link>
                    </h3>
                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#3D4C5E]">
                      {post.excerpt}
                    </p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-[#F4F4F4] pt-4 text-xs">
                    <span className="text-[#64748B]">{post.author.name}</span>
                    <Link
                      href={`/insights/${post.slug}`}
                      className="inline-flex items-center gap-1 font-semibold text-[#090B0E] group-hover:text-[#BD3F3D]"
                    >
                      Read More
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 10: CONVERSION SECTION (#FFFFFF) */}
      <section className="bg-[#FFFFFF] py-20 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 text-base font-medium text-[#090B0E]">
                <SeoxSparkIcon className="h-4 w-4 text-[#090B0E]" />
                <span>Start a Conversation</span>
              </div>
              <h2 className="mt-3 text-4xl font-semibold leading-[1.1] tracking-[-0.025em] text-[#090B0E] sm:text-5xl">
                {settings.conversionHeadline}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#3D4C5E]">
                Share your commercial objectives, target markets, and timeline. A senior strategist
                reviews every enquiry directly—no scripted sales handoffs.
              </p>

              <div className="mt-8 space-y-4 rounded-[9px] bg-[#F4F4F4] p-6 text-sm">
                <div>
                  <span className="font-mono text-xs uppercase tracking-wider text-[#64748B]">
                    Direct Email
                  </span>
                  <p className="mt-1 font-semibold text-[#090B0E]">{settings.contactEmail}</p>
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link href="/book-consultation" className="seox-btn-lime px-5 py-2.5 text-xs">
                    Book Strategy Call
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="seox-btn-dark px-5 py-2.5 text-xs"
                  >
                    WhatsApp Direct
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <LeadCaptureForm
                sourceLabel="Homepage Conversion Section"
                submitLabel="Send Enquiry to Strategy Team"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
