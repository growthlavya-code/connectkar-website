import { buildBreadcrumbJsonLd, buildMetadata, getSiteSettings } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";

export const revalidate = 3600;

export async function generateMetadata() {
  return buildMetadata({
    title: "Terms and Conditions | ConnectKar",
    description: "Terms of website use, indicative estimators, and client service engagement boundaries for ConnectKar.",
    path: "/terms",
  });
}

export default async function TermsPage() {
  const settings = await getSiteSettings();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Terms & Conditions", path: "/terms" },
  ];

  return (
    <article className="mx-auto max-w-[900px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />
      <h1 className="text-4xl font-semibold tracking-[-0.03em] text-[#090B0E]">
        Terms and Conditions
      </h1>
      <p className="mt-2 font-mono text-xs text-[#64748B]">
        Draft legal template — review with legal counsel before commercial launch.
      </p>
      <div className="ck-prose mt-8">
        <h2>1. Informational Nature of Website Tools</h2>
        <p>
          Automated website audit results, AI assistant responses, and budget estimator outputs
          published by {settings.brandName} are indicative planning aids only and do not constitute
          a binding commercial quotation or service-level guarantee.
        </p>
        <h2>2. No Guaranteed Third-Party Platform Outcomes</h2>
        <p>
          Search engines, advertising networks, and generative AI systems are independent third-party
          platforms. Commercial scopes are governed exclusively by signed client statements of work.
        </p>
        <h2>3. Intellectual Property</h2>
        <p>
          All original site content, copy, and code remain the property of {settings.brandName}
          unless transferred under an executed client agreement.
        </p>
      </div>
    </article>
  );
}
