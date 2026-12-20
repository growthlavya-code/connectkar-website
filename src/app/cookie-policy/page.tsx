import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";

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
    <article className="mx-auto max-w-[900px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />
      <h1 className="text-4xl font-semibold tracking-[-0.03em] text-[#090B0E]">Cookie Policy</h1>
      <div className="ck-prose mt-8">
        <h2>1. Essential Cookies</h2>
        <p>
          Used strictly for site security, consent preference storage, and authenticated staff
          access to the administrative CMS. These cannot be disabled without breaking core
          functionality.
        </p>
        <h2>2. Optional Analytics Cookies</h2>
        <p>
          Google Analytics 4, Google Tag Manager, or Microsoft Clarity load only when configured by
          ConnectKar and explicitly accepted via the on-site consent banner.
        </p>
      </div>
    </article>
  );
}
