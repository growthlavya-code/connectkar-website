import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { buildBreadcrumbJsonLd, buildFaqJsonLd, buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";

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
    <div className="mx-auto max-w-[1100px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={[buildBreadcrumbJsonLd(crumbs), buildFaqJsonLd(faqs)]} />
      <Breadcrumbs items={crumbs} />

      <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#BD3F3D]">
        Answer Hub (AEO)
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-[-0.035em] text-[#090B0E] sm:text-5xl">
        Direct answers to practical buyer questions.
      </h1>

      <div className="mt-12 divide-y divide-[#E5E7EB] border-t border-[#E5E7EB]">
        {faqs.map((f) => (
          <div key={f.id} className="py-7">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
              {f.category}
            </p>
            <h2 className="mt-2 text-xl font-semibold text-[#090B0E]">{f.question}</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#3D4C5E]">{f.answer}</p>
          </div>
        ))}
      </div>

      <div className="mt-14 border border-[#E5E7EB] bg-white p-8">
        <h2 className="text-xl font-semibold text-[#090B0E]">Still have a specific question?</h2>
        <p className="mt-2 text-sm text-[#3D4C5E]">
          Use our AI Marketing Assistant in the bottom-right corner or speak directly with a
          strategist.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/book-consultation"
            className="bg-[#090B0E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#ADFF1C] hover:text-[#090B0E]"
          >
            Book a Strategy Call
          </Link>
          <Link
            href="/contact"
            className="border border-[#090B0E] px-5 py-2.5 text-sm font-medium text-[#090B0E]"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
