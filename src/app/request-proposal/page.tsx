import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";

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
    <div className="mx-auto max-w-[1160px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />

      <div className="max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
          Structured Proposal Request
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.035em] text-[#111214] sm:text-5xl">
          Request a tailored scope &amp; commercial roadmap.
        </h1>
        <p className="mt-4 text-base text-[#52565E]">
          Share your required services, markets, and goals. We respond with clear deliverables,
          timelines, and honest scope boundaries—never recycled boilerplate quotes.
        </p>
      </div>

      <div className="mt-10">
        <LeadCaptureForm
          sourceLabel="Request a Proposal"
          submitLabel="Request Formal Proposal"
        />
      </div>
    </div>
  );
}
