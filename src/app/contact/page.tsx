import { Mail, Phone, MapPin, MessageCircle } from "lucide-react";
import { buildBreadcrumbJsonLd, buildMetadata, getSiteSettings } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { PageHeroBanner } from "@/components/PageHeroBanner";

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
    <div className="bg-white text-[#090B0E]">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow="Direct Strategy Desk"
        badge="1-Business-Day SLA"
        title="Let's Talk About Your Next Move."
        subtitle="Every enquiry routes straight to ConnectKar's CRM and is reviewed by a senior strategist."
        image="/images/hero-studio.jpg"
        imageAlt="ConnectKar strategy and client onboarding studio"
      />

      <section className="bg-[#F4F4F4] py-16 lg:py-20">
        <div className="mx-auto grid max-w-[1320px] gap-8 px-5 sm:px-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-[16px] bg-[#090B0E] p-7 text-white sm:p-8">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#ADFF1C]">
                Direct Channels
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-[-0.02em]">
                Connect With Our Team.
              </h2>

              <div className="mt-6 space-y-4 text-sm">
                <div className="flex items-start gap-3 rounded-[10px] border border-white/10 bg-white/[0.04] p-4">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#ADFF1C]" />
                  <div>
                    <p className="font-mono text-[10px] uppercase text-white/60">Email</p>
                    <p className="mt-0.5 font-semibold text-white">{settings.contactEmail}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-[10px] border border-white/10 bg-white/[0.04] p-4">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#ADFF1C]" />
                  <div>
                    <p className="font-mono text-[10px] uppercase text-white/60">Phone</p>
                    <p className="mt-0.5 font-semibold text-white">{settings.contactPhone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-[10px] border border-white/10 bg-white/[0.04] p-4">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#ADFF1C]" />
                  <div>
                    <p className="font-mono text-[10px] uppercase text-white/60">
                      Delivery Footprint
                    </p>
                    <p className="mt-0.5 text-white/85">{settings.registeredCity}</p>
                  </div>
                </div>
              </div>

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="seox-btn-lime mt-6 w-full justify-center py-3 text-sm"
              >
                <MessageCircle className="h-4 w-4" />
                Start WhatsApp Conversation
              </a>
            </div>
          </div>

          <div className="rounded-[16px] border border-[#E5E7EB] bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
            <LeadCaptureForm sourceLabel="Contact Page" submitLabel="Send Message" />
          </div>
        </div>
      </section>
    </div>
  );
}
