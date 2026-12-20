import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { PageHeroBanner } from "@/components/PageHeroBanner";

export const revalidate = 3600;

export async function generateMetadata() {
  return buildMetadata({
    title: "Cookie Policy | ConnectKar",
    description: "Overview of essential session cookies and optional consent-gated analytics cookies used on ConnectKar.",
    path: "/cookie-policy",
  });
}

export default function CookiePolicyPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Cookie Policy", path: "/cookie-policy" },
  ];

  return (
    <article className="bg-white text-[#090B0E]">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow="Consent & Tracking"
        title="Cookie Policy"
        subtitle="Essential security cookies and consent-gated optional analytics."
      />

      <div className="mx-auto max-w-[900px] px-5 py-14 sm:px-8 lg:py-20">
        <div className="ck-prose">
          <h2>1. Essential Cookies</h2>
          <p>
            Used strictly for site security, consent preference storage, and authenticated staff
            access to the administrative CMS. These cannot be disabled without breaking core
            functionality.
          </p>
          <h2>2. Optional Analytics Cookies</h2>
          <p>
            Google Analytics 4, Google Tag Manager, or Microsoft Clarity load only when configured
            by ConnectKar and explicitly accepted via the on-site consent banner.
          </p>
        </div>
      </div>
    </article>
  );
}
