import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildFaqJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { PageHeroBanner } from "@/components/PageHeroBanner";
import { LimeCtaBand } from "@/components/LimeCtaBand";

export const revalidate = 600;

export async function generateMetadata() {
  return buildMetadata({
    title: "Frequently Asked Questions (FAQs) | ConnectKar",
    description:
      "Direct, factual answers on digital marketing costs in India, SEO vs AEO vs GEO, international outsourcing, and how ConnectKar partners with growth teams.",
    path: "/faqs",
  });
}

export default async function FaqsPage() {
  const faqs = await prisma.faqItem.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
  });

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "FAQs", path: "/faqs" },
  ];

  return (
    <div className="bg-white text-[#090B0E]">
      <JsonLd data={[buildBreadcrumbJsonLd(crumbs), buildFaqJsonLd(faqs)]} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow="Answer Hub (AEO)"
        badge={`${faqs.length} Direct Answers`}
        title="Plain-Spoken Answers To Practical Buyer Questions."
        subtitle="Transparent facts on Indian agency pricing, SEO vs GEO, timelines, and international collaboration."
        image="/images/hero-studio.jpg"
        imageAlt="ConnectKar leadership answering practical marketing questions"
        primaryCta={{ label: "Book a Strategy Call", href: "/book-consultation" }}
        secondaryCta={{ label: "Estimate Budget", href: "/tools/budget-estimator" }}
      />

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <div className="grid gap-5 md:grid-cols-2">
            {faqs.map((f, idx) => (
              <div
                key={f.id}
                className="flex flex-col justify-between rounded-[14px] border border-[#E5E7EB] bg-[#F4F4F4] p-7"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#090B0E] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#ADFF1C]">
                      {f.category}
                    </span>
                    <span className="font-mono text-xs text-[#64748B]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h2 className="mt-4 text-lg font-bold tracking-[-0.02em] text-[#090B0E]">
                    {f.question}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#4B5563]">{f.answer}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <LimeCtaBand
        title="Still Have A Specific Question?"
        subtitle="Ask our AI Marketing Assistant or speak directly with a senior strategist."
        primaryLabel="Book a Strategy Call"
        primaryHref="/book-consultation"
        secondaryLabel="Contact Us"
        secondaryHref="/contact"
      />
    </div>
  );
}
