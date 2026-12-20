import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, ArrowRight, Globe2, MapPin, ShieldCheck, Wrench } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildMetadata, getSiteSettings } from "@/lib/seo";
import { safeJsonParse } from "@/lib/utils";
import { EditorialReveal, GsapStaggerGrid } from "@/components/MotionPrimitives";
import { HomeServicesInteractive } from "@/components/HomeServicesInteractive";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";

export const revalidate = 300;

export async function generateMetadata() {
  const settings = await getSiteSettings();
  return buildMetadata({
    title: `${settings.brandName} | Marketing, Branding, SEO & AI Growth Agency in India`,
    description:
      "ConnectKar is an India-based marketing, advertising, branding, technical SEO, and AI growth agency serving Mumbai, Bengaluru, Chennai, and international markets.",
    path: "/",
  });
}

const PROCESS_STEPS = [
  {
    num: "01",
    title: "Business Understanding",
    detail: "Commercial economics, sales cycle diagnostics, unit targets, and internal constraints before proposing channels.",
  },
  {
    num: "02",
    title: "Research & Strategy",
    detail: "Category positioning, buyer search intent, competitor white-space, and capital-efficient channel architecture.",
  },
  {
    num: "03",
    title: "Creative Direction",
    detail: "Original brand systems, editorial copywriting, conversion landing pages, and studio-grade campaign assets.",
  },
  {
    num: "04",
    title: "Campaign Execution",
    detail: "Disciplined rollout across technical SEO, AI search optimization, paid media, social ecosystems, and CRM flows.",
  },
  {
    num: "05",
    title: "Measurement",
    detail: "First-party analytics, server-side conversion tracking, and CRM pipeline attribution separating fact from estimate.",
  },
  {
    num: "06",
    title: "Continuous Improvement",
    detail: "Structured creative testing, technical refinements, and quarterly strategy calibration tied to commercial pipeline.",
  },
];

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
        take: 3,
      }),
    ]);

  const waHref = `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    "Hello ConnectKar, I would like to discuss a marketing or growth engagement."
  )}`;

  return (
    <div className="bg-[#FAF9F6]">
      {/* SECTION 1: HERO */}
      <section className="border-b border-[#E5E3DC] pb-16 pt-12 sm:pt-20 lg:pb-24 lg:pt-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#767B84]">
                ConnectKar — India &amp; International Growth Agency
              </p>
              <h1 className="mt-5 text-[2.75rem] font-semibold leading-[1.03] tracking-[-0.04em] text-[#111214] sm:text-[4.25rem] lg:text-[5.25rem]">
                {settings.heroHeadline}
              </h1>
            </div>
            <div className="lg:col-span-4 lg:pb-2">
              <p className="text-[1.0625rem] leading-[1.65] text-[#52565E]">
                {settings.heroSubheadline}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/book-consultation"
                  className="inline-flex items-center gap-2 bg-[#111214] px-6 py-3.5 text-sm font-medium text-[#FAF9F6] transition-colors hover:bg-[#D94326]"
                >
                  {settings.heroPrimaryCta}
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/work"
                  className="inline-flex items-center gap-2 border border-[#111214] bg-transparent px-6 py-3.5 text-sm font-medium text-[#111214] transition-colors hover:bg-[#111214] hover:text-[#FAF9F6]"
                >
                  {settings.heroSecondaryCta}
                </Link>
              </div>
            </div>
          </div>

          {/* Full-width art-directed hero photograph */}
          <div className="mt-12 lg:mt-16">
            <div className="relative aspect-[16/9] w-full overflow-hidden border border-[#E5E3DC] bg-[#EAE7DF]">
              <Image
                src="/images/hero-studio.jpg"
                alt="Sunlit ConnectKar strategy and creative direction studio table with editorial layout proofs and brand color swatches"
                fill
                priority
                sizes="(max-width: 1360px) 100vw, 1360px"
                className="object-cover"
              />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E3DC] pb-4 font-mono text-xs text-[#767B84]">
              <span>POSITIONING: {settings.positioning.toUpperCase()}</span>
              <span>MARKETS: MUMBAI • BENGALURU • CHENNAI • GLOBAL REMOTE</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: ABOUT CONNECTKAR */}
      <section className="border-b border-[#E5E3DC] py-20 lg:py-28">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
                01 / About ConnectKar
              </p>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.03em] text-[#111214] sm:text-4xl">
                Built as a business acquisition partner, not a passive portfolio studio.
              </h2>
            </div>
            <div className="lg:col-span-7 lg:col-start-6">
              <EditorialReveal>
                <p className="font-serif text-3xl leading-[1.28] text-[#111214] sm:text-[2.35rem]">
                  &ldquo;{settings.positioning}&rdquo;
                </p>
                <p className="mt-6 text-base leading-[1.75] text-[#52565E]">
                  Too many businesses split brand thinking, technical SEO, paid acquisition, web
                  engineering, and AI automation across disconnected vendors. ConnectKar unifies
                  commercial strategy, original art direction, search engineering, and governed AI
                  workflows into one accountable growth system—serving ambitious companies across
                  India and overseas.
                </p>
                <div className="mt-8 grid gap-6 border-t border-[#E5E3DC] pt-8 sm:grid-cols-3">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-[#767B84]">
                      Principle 01
                    </p>
                    <p className="mt-2 text-sm font-semibold text-[#111214]">
                      Strategy Before Spend
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#52565E]">
                      Clear ICP positioning and funnel diagnostics before scaling channel budgets.
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-[#767B84]">
                      Principle 02
                    </p>
                    <p className="mt-2 text-sm font-semibold text-[#111214]">
                      Engineering-Grade Search
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#52565E]">
                      Server-rendered Next.js, Entity SEO, AEO, and GEO built into the foundation.
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-[#767B84]">
                      Principle 03
                    </p>
                    <p className="mt-2 text-sm font-semibold text-[#111214]">
                      Radical Commercial Honesty
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#52565E]">
                      No artificial ranking guarantees, no fake metrics, and 100% client asset ownership.
                    </p>
                  </div>
                </div>
                <Link
                  href="/about"
                  className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#111214] underline underline-offset-4 hover:text-[#D94326]"
                >
                  Read our agency philosophy
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </EditorialReveal>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: INTERACTIVE SERVICES */}
      <section className="border-b border-[#E5E3DC] bg-[#F3F1EB]/60 py-20 lg:py-28">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
                02 / Capabilities &amp; AI Marketing
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#111214] sm:text-5xl">
                Human strategy paired with modern AI &amp; search engineering.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#52565E]">
              Every capability is grouped around the business outcome it solves, with clear
              transparency between confirmed core offerings and managed pilot services.
            </p>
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

      {/* SECTION 4: FEATURED WORK */}
      <section className="border-b border-[#E5E3DC] py-20 lg:py-28">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
          <div className="mb-14 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
                03 / Featured Work
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#111214] sm:text-5xl">
                Editorial case studies built around real business challenges.
              </h2>
            </div>
            <Link
              href="/case-studies"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111214] underline underline-offset-4 hover:text-[#D94326]"
            >
              View All Case Studies
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="space-y-12">
            {caseStudies.map((cs, idx) => {
              const deliverables = safeJsonParse<string[]>(cs.deliverablesJson, []);
              return (
                <article
                  key={cs.id}
                  className="grid gap-8 border border-[#E5E3DC] bg-[#FFFFFF] p-6 sm:p-8 lg:grid-cols-12 lg:items-center"
                >
                  <div className={`lg:col-span-6 ${idx % 2 === 1 ? "lg:order-2" : ""}`}>
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAE7DF]">
                      <Image
                        src={cs.coverImage}
                        alt={cs.coverImageAlt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        className="object-cover transition-transform duration-700 hover:scale-[1.03]"
                      />
                    </div>
                  </div>
                  <div className={`lg:col-span-6 ${idx % 2 === 1 ? "lg:order-1" : ""}`}>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#767B84]">
                      <span>{cs.industry}</span>
                      <span>•</span>
                      <span>{cs.market}</span>
                      {cs.isSamplePlaceholder && (
                        <span className="border border-amber-300 bg-amber-50 px-2 py-0.5 text-amber-900">
                          Editorial Template — Pending Client Approval
                        </span>
                      )}
                    </div>
                    <h3 className="mt-3 text-2xl font-semibold leading-snug tracking-[-0.025em] text-[#111214] sm:text-3xl">
                      <Link href={`/case-studies/${cs.slug}`} className="hover:text-[#D94326]">
                        {cs.title}
                      </Link>
                    </h3>
                    <div className="mt-5 space-y-3 text-sm leading-relaxed text-[#52565E]">
                      <p>
                        <strong className="font-semibold text-[#111214]">Challenge:</strong>{" "}
                        {cs.challenge}
                      </p>
                      <p>
                        <strong className="font-semibold text-[#111214]">Strategy:</strong>{" "}
                        {cs.strategy}
                      </p>
                    </div>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {deliverables.map((d) => (
                        <span
                          key={d}
                          className="border border-[#E5E3DC] bg-[#FAF9F6] px-2.5 py-1 text-xs text-[#52565E]"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                    <Link
                      href={`/case-studies/${cs.slug}`}
                      className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#111214] hover:text-[#D94326]"
                    >
                      Read Full Case Study
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5: OUR PROCESS */}
      <section className="border-b border-[#26282E] bg-[#111214] py-20 text-[#FAF9F6] lg:py-28">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
              04 / Our Process
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-5xl">
              Six disciplined stages from diagnostic clarity to compounding growth.
            </h2>
          </div>

          <GsapStaggerGrid className="mt-14 grid gap-px bg-[#26282E] sm:grid-cols-2 lg:grid-cols-3">
            {PROCESS_STEPS.map((step) => (
              <div
                key={step.num}
                data-gsap-item
                className="bg-[#111214] p-7 sm:p-9"
              >
                <span className="font-mono text-xs text-[#D94326]">{step.num}</span>
                <h3 className="mt-4 text-xl font-semibold tracking-[-0.02em] text-[#FAF9F6]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A7ACB5]">{step.detail}</p>
              </div>
            ))}
          </GsapStaggerGrid>
        </div>
      </section>

      {/* SECTION 6: INDUSTRIES */}
      <section className="border-b border-[#E5E3DC] py-20 lg:py-28">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
                05 / Industries
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#111214] sm:text-4xl">
                Sector fluency across B2B, consumer, and regulated markets.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#52565E]">
                Buyer psychology, compliance constraints, and acquisition economics differ sharply by
                category. We adapt channel mix and editorial depth to each vertical.
              </p>
            </div>
            <div className="divide-y divide-[#E5E3DC] border-t border-[#E5E3DC] lg:col-span-7 lg:col-start-6">
              {industries.map((ind) => (
                <Link
                  key={ind.id}
                  href={`/industries/${ind.slug}`}
                  className="group flex items-center justify-between py-5 transition-colors"
                >
                  <div>
                    <h3 className="text-lg font-semibold text-[#111214] group-hover:text-[#D94326]">
                      {ind.name}
                    </h3>
                    <p className="mt-1 text-sm text-[#52565E]">{ind.intro}</p>
                  </div>
                  <ArrowUpRight className="ml-4 h-5 w-5 shrink-0 text-[#9CA0A8] group-hover:text-[#D94326]" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: INDIA AND INTERNATIONAL REACH */}
      <section className="border-b border-[#E5E3DC] bg-[#FFFFFF] py-20 lg:py-28">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
                06 / India &amp; International Reach
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#111214] sm:text-5xl">
                Built in India. Engineered for priority metros and global growth.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#52565E]">
                {settings.serviceDeliverySummary}
              </p>

              <div className="mt-8 grid gap-6 sm:grid-cols-2">
                <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-5">
                  <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#111214]">
                    <MapPin className="h-4 w-4 text-[#D94326]" />
                    India Priority Markets
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {locations.map((loc) => (
                      <Link
                        key={loc.slug}
                        href={`/locations/${loc.slug}`}
                        className="border border-[#E5E3DC] bg-white px-3 py-1 text-xs font-medium text-[#111214] hover:border-[#D94326] hover:text-[#D94326]"
                      >
                        {loc.city}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="border border-[#E5E3DC] bg-[#FAF9F6] p-5">
                  <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#111214]">
                    <Globe2 className="h-4 w-4 text-[#0F4C45]" />
                    International Markets
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {intlMarkets.map((m) => (
                      <Link
                        key={m.slug}
                        href={`/international/${m.slug}`}
                        className="border border-[#E5E3DC] bg-white px-3 py-1 text-xs font-medium text-[#111214] hover:border-[#0F4C45] hover:text-[#0F4C45]"
                      >
                        {m.country}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-5 text-sm font-semibold">
                <Link
                  href="/international"
                  className="inline-flex items-center gap-1.5 text-[#111214] underline underline-offset-4 hover:text-[#D94326]"
                >
                  International Outsourcing Hub
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/services/india-market-entry-marketing"
                  className="inline-flex items-center gap-1.5 text-[#D94326] underline underline-offset-4"
                >
                  Foreign Brands Entering India
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#E5E3DC] bg-[#EAE7DF]">
                <Image
                  src="/images/india-global.jpg"
                  alt="Contemporary Indian commercial sandstone and steel architecture in golden afternoon sunlight"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE AI DIAGNOSTICS BAND */}
      <section className="border-b border-[#E5E3DC] bg-[#F3F1EB] py-16">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
          <div className="grid gap-6 lg:grid-cols-4 lg:items-center">
            <div>
              <p className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-[#0F4C45]">
                <Wrench className="h-3.5 w-3.5" />
                Interactive Tools
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.025em] text-[#111214]">
                Evaluate your site &amp; scope before our first call.
              </h2>
            </div>
            {[
              {
                title: "Website Marketing Audit",
                desc: "Inspect live metadata, JSON-LD, mobile tags & AI crawler access.",
                href: "/tools/website-audit",
              },
              {
                title: "Marketing Budget Estimator",
                desc: "Model indicative INR or USD monthly ranges by objective.",
                href: "/tools/budget-estimator",
              },
              {
                title: "AI Project Brief Generator",
                desc: "Turn rough goals into a structured agency brief in 2 minutes.",
                href: "/tools/brief-generator",
              },
            ].map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="group border border-[#E5E3DC] bg-[#FFFFFF] p-6 transition-colors hover:border-[#111214]"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-[#111214] group-hover:text-[#D94326]">
                    {tool.title}
                  </h3>
                  <ArrowUpRight className="h-4 w-4 text-[#9CA0A8] group-hover:text-[#D94326]" />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#52565E]">{tool.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: CLIENT TESTIMONIALS (Strictly Authentic / Approval-Gated) */}
      <section className="border-b border-[#E5E3DC] py-20 lg:py-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
            07 / Client Voices
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#111214]">
            Verified client endorsements only.
          </h2>

          {testimonials.length > 0 ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t) => (
                <blockquote
                  key={t.id}
                  className="flex flex-col justify-between border border-[#E5E3DC] bg-[#FFFFFF] p-7"
                >
                  <p className="font-serif text-xl leading-relaxed text-[#111214]">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <footer className="mt-6 border-t border-[#E5E3DC] pt-4 text-xs text-[#52565E]">
                    <p className="font-semibold text-[#111214]">{t.authorName}</p>
                    <p>
                      {t.authorRole}
                      {t.company ? `, ${t.company}` : ""} • {t.market}
                    </p>
                  </footer>
                </blockquote>
              ))}
            </div>
          ) : (
            <div className="mt-8 flex flex-col justify-between gap-6 border border-[#E5E3DC] bg-[#FFFFFF] p-8 sm:flex-row sm:items-center">
              <div className="flex items-start gap-4">
                <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-[#0F4C45]" />
                <div>
                  <h3 className="text-base font-semibold text-[#111214]">
                    Zero fabricated testimonials policy
                  </h3>
                  <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#52565E]">
                    ConnectKar never publishes synthetic reviews or unapproved client logos. Approved
                    client quotes published through{" "}
                    <span className="font-mono text-xs text-[#111214]">
                      Admin → Work &amp; Testimonials
                    </span>{" "}
                    appear here automatically once verified.
                  </p>
                </div>
              </div>
              <Link
                href="/book-consultation"
                className="shrink-0 border border-[#111214] px-5 py-2.5 text-sm font-medium text-[#111214] hover:bg-[#111214] hover:text-white"
              >
                Request References
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 9: INSIGHTS & RESOURCE HUB */}
      <section className="border-b border-[#E5E3DC] py-20 lg:py-28">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
          <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
                08 / Insights &amp; Playbooks
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#111214] sm:text-4xl">
                Original research on search, AI discovery, and market growth.
              </h2>
            </div>
            <div className="flex gap-6 text-sm font-semibold">
              <Link
                href="/insights"
                className="text-[#111214] underline underline-offset-4 hover:text-[#D94326]"
              >
                All Articles
              </Link>
              <Link
                href="/resources/glossary"
                className="text-[#52565E] underline underline-offset-4 hover:text-[#111214]"
              >
                Marketing Glossary
              </Link>
            </div>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {posts.map((post) => (
              <article
                key={post.id}
                className="group flex flex-col border border-[#E5E3DC] bg-[#FFFFFF]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EAE7DF]">
                  <Image
                    src={post.coverImage}
                    alt={post.coverImageAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[#767B84]">
                    <span>{post.category}</span>
                    <span>{post.readingTime} min read</span>
                  </div>
                  <h3 className="mt-3 text-xl font-semibold leading-snug tracking-[-0.02em] text-[#111214] group-hover:text-[#D94326]">
                    <Link href={`/insights/${post.slug}`}>{post.title}</Link>
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-[#52565E]">
                    {post.excerpt}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-[#F3F1EB] pt-4 text-xs text-[#767B84]">
                    <span>{post.author.name}</span>
                    <Link
                      href={`/insights/${post.slug}`}
                      className="font-semibold text-[#111214] group-hover:text-[#D94326]"
                    >
                      Read →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 10: CONVERSION SECTION */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
                09 / Start a Conversation
              </p>
              <h2 className="mt-3 text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-[#111214] sm:text-5xl">
                {settings.conversionHeadline}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#52565E]">
                Share your commercial objectives, target markets, and timeline. A senior strategist
                reviews every enquiry directly—no scripted sales handoffs.
              </p>

              <div className="mt-8 space-y-4 border-t border-[#E5E3DC] pt-6 text-sm">
                <div>
                  <span className="font-mono text-xs uppercase tracking-wider text-[#767B84]">
                    Direct Email
                  </span>
                  <p className="mt-1 font-medium text-[#111214]">{settings.contactEmail}</p>
                </div>
                <div>
                  <span className="font-mono text-xs uppercase tracking-wider text-[#767B84]">
                    Quick Channels
                  </span>
                  <div className="mt-2.5 flex flex-wrap gap-3">
                    <Link
                      href="/book-consultation"
                      className="inline-flex items-center gap-1.5 bg-[#111214] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#D94326]"
                    >
                      Book Strategy Call
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 border border-[#0F4C45] px-4 py-2.5 text-xs font-medium text-[#0F4C45] hover:bg-[#0F4C45] hover:text-white"
                    >
                      WhatsApp Direct
                    </a>
                    <Link
                      href="/request-proposal"
                      className="inline-flex items-center gap-1.5 border border-[#E5E3DC] bg-white px-4 py-2.5 text-xs font-medium text-[#111214] hover:border-[#111214]"
                    >
                      Request Formal Proposal
                    </Link>
                  </div>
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
