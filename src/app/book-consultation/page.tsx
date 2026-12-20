import { Clock, CheckCircle2 } from "lucide-react";
import { buildBreadcrumbJsonLd, buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { LeadCaptureForm } from "@/components/LeadCaptureForm";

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
    <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-8 lg:py-20">
      <JsonLd data={buildBreadcrumbJsonLd(crumbs)} />
      <Breadcrumbs items={crumbs} />

      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#BD3F3D]">
            Strategy Session
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.035em] text-[#090B0E] sm:text-5xl">
            Book a 30-minute Strategy Call.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#3D4C5E]">
            A focused working conversation with a senior strategist covering your current growth
            bottlenecks, target markets, and priority levers.
          </p>

          <div className="mt-8 space-y-4 border border-[#E5E7EB] bg-white p-6">
            <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#0F4C45]">
              <Clock className="h-4 w-4" />
              What We Cover
            </p>
            <ul className="space-y-2.5 text-sm text-[#3D4C5E]">
              {[
                "Diagnostic review of your website, search visibility, and current funnel",
                "Clear recommendation on highest-ROI next 90 days",
                "Transparent discussion of delivery model (India or cross-time-zone)",
                "Zero high-pressure pitch deck or artificial guarantees",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F4C45]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-7">
          <LeadCaptureForm
            sourceLabel="Strategy Consultation Booking"
            submitLabel="Request Strategy Call Slot"
          />
        </div>
      </div>
    </div>
  );
}
