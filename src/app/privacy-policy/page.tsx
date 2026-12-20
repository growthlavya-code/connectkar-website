import { buildBreadcrumbJsonLd, buildMetadata, getSiteSettings } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { PageHeroBanner } from "@/components/PageHeroBanner";

export const revalidate = 3600;

export async function generateMetadata() {
  return buildMetadata({
    title: "Privacy Policy | ConnectKar",
    description: "How ConnectKar collects, protects, and uses business enquiry data and website analytics.",
    path: "/privacy-policy",
  });
}

export default async function PrivacyPolicyPage() {
  const settings = await getSiteSettings();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Privacy Policy", path: "/privacy-policy" },
  ];

  return (
    <article className="bg-white text-[#090B0E]">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow="Legal & Data Governance"
        badge="Privacy-First"
        title="Privacy Policy"
        subtitle="Draft legal template — review with legal counsel before commercial launch."
      />

      <div className="mx-auto max-w-[900px] px-5 py-14 sm:px-8 lg:py-20">
        <div className="ck-prose">
          <h2>1. Information We Collect</h2>
          <p>
            When you submit a consultation booking, proposal request, or project brief to{" "}
            {settings.brandName}, we collect only the business contact details you explicitly
            provide (such as name, work email, company name, city/country, and project context).
          </p>
          <h2>2. How We Use Your Data</h2>
          <p>
            We use enquiry data strictly to evaluate and respond to your request. Optional marketing
            communications are sent only when explicit opt-in consent is recorded, and you may opt
            out at any time.
          </p>
          <h2>3. Analytics &amp; Privacy</h2>
          <p>
            We do not transmit sensitive personal information or raw CRM records to advertising or
            analytics platforms. Optional analytics scripts load only after cookie preference
            approval.
          </p>
          <h2>4. Data Access &amp; Deletion Requests</h2>
          <p>
            To request access, correction, or deletion of your enquiry records, email{" "}
            <strong>{settings.contactEmail}</strong>.
          </p>
        </div>
      </div>
    </article>
  );
}
