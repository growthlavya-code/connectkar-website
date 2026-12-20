import { Clock, CheckCircle2 } from "lucide-react";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";
import { PageHeroBanner } from "@/components/PageHeroBanner";

export const revalidate = 600;

export async function generateMetadata() {
  return buildMetadata({
    title: "Book a Strategy Consultation | ConnectKar",
    description:
      "Schedule a 30-minute strategy consultation with ConnectKar to review your digital acquisition, SEO, AI search visibility, or India market entry plan.",
    path: "/book-consultation",
  });
}

export default function BookConsultationPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Book a Consultation", path: "/book-consultation" },
  ];

  return (
    <div className="bg-white text-[#090B0E]">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />

      <PageHeroBanner
        crumbs={crumbs}
        eyebrow="Strategy Session"
        badge="30 Minutes • Senior Leads"
        title="Book Your Strategy Call."
        subtitle="A working conversation on your AI search visibility, paid media funnel, and highest-ROI 90-day levers."
        image="/images/ai-studio.jpg"
        imageAlt="ConnectKar strategy call and creative direction studio"
      />

      <section className="bg-[#F4F4F4] py-16 lg:py-20">
        <div className="mx-auto grid max-w-[1320px] gap-8 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="rounded-[16px] bg-[#090B0E] p-7 text-white sm:p-8">
              <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#ADFF1C]">
                <Clock className="h-4 w-4" />
                What We Cover In 30 Min
              </p>
              <ul className="mt-5 space-y-3.5 text-sm text-white/85">
                {[
                  "Diagnostic review of your website, SEO/GEO visibility & current funnel",
                  "Clear recommendation on highest-ROI next 90 days",
                  "Transparent India or cross-time-zone delivery model",
                  "Zero high-pressure pitch deck or artificial guarantees",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#ADFF1C]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-[16px] border border-[#E5E7EB] bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
            <LeadCaptureForm
              sourceLabel="Strategy Consultation Booking"
              submitLabel="Request Strategy Call Slot"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
