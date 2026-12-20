import { CheckCircle2 } from "lucide-react";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { PageHeroBanner } from "@/components/PageHeroBanner";

export const revalidate = 600;

export async function generateMetadata() {
  return buildMetadata({
    title: "Request a Proposal | ConnectKar Marketing & Growth Agency",
    description:
      "Request a tailored marketing, branding, SEO, Next.js web development, or AI automation proposal from ConnectKar.",
    path: "/request-proposal",
  });
}

export default function RequestProposalPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Request a Proposal", path: "/request-proposal" },
  ];

  return (
    <div className="bg-white text-[#090B0E]">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow="Structured Proposal Request"
        badge="Custom Scope"
        title="Request A Tailored Commercial Roadmap."
        subtitle="Clear deliverables, realistic timelines, and honest scope boundaries — zero recycled boilerplate."
        image="/images/brand-identity.jpg"
        imageAlt="ConnectKar structured proposal and strategy cards"
      />

      <section className="bg-[#F4F4F4] py-16 lg:py-20">
        <div className="mx-auto grid max-w-[1320px] gap-8 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="rounded-[16px] bg-[#090B0E] p-7 text-white">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#ADFF1C]">
                What Your Proposal Includes
              </p>
              <ul className="mt-5 space-y-3 text-sm text-white/85">
                {[
                  "Channel & AI Search opportunity audit",
                  "90-day sprint deliverables & milestones",
                  "Transparent INR / USD investment options",
                  "100% client-owned code, ad accounts & data",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#ADFF1C]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-[16px] border border-[#E5E7EB] bg-white p-6 shadow-sm sm:p-8 lg:col-span-8">
            <LeadCaptureForm
              sourceLabel="Request a Proposal"
              submitLabel="Request Formal Proposal"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
