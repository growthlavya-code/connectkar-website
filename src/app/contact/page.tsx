import { buildBreadcrumbJsonLd, buildMetadata, getSiteSettings } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";

export const revalidate = 600;

export async function generateMetadata() {
  return buildMetadata({
    title: "Contact ConnectKar | Marketing & AI Growth Agency India",
    description:
      "Contact ConnectKar to discuss digital marketing, branding, technical SEO, AI search optimization, or India market entry.",
    path: "/contact",
  });
}

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const waHref = `https://wa.me/${settings.whatsappNumber.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
    "Hello ConnectKar team, I have a business enquiry."
  )}`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact" },
  ];

  return (
    <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />

      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
            Contact ConnectKar
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.035em] text-[#111214] sm:text-5xl">
            Let&apos;s Talk About Your Next Move.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#52565E]">
            Every enquiry goes directly into ConnectKar&apos;s CRM and is reviewed by a senior
            strategist within one business day.
          </p>

          <div className="mt-8 space-y-5 border-t border-[#E5E3DC] pt-6 text-sm">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-[#767B84]">Email</p>
              <p className="mt-1 font-semibold text-[#111214]">{settings.contactEmail}</p>
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-[#767B84]">Phone</p>
              <p className="mt-1 font-semibold text-[#111214]">{settings.contactPhone}</p>
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-[#767B84]">
                Delivery Footprint
              </p>
              <p className="mt-1 text-[#52565E]">{settings.registeredCity}</p>
            </div>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-[#0F4C45] px-5 py-2.5 text-xs font-semibold text-[#0F4C45] hover:bg-[#0F4C45] hover:text-white"
            >
              Start WhatsApp Conversation
            </a>
          </div>
        </div>

        <div className="lg:col-span-7">
          <LeadCaptureForm sourceLabel="Contact Page" submitLabel="Send Message" />
        </div>
      </div>
    </div>
  );
}
