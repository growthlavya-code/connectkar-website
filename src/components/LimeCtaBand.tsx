import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function LimeCtaBand({
  title = "Ready To Scale With AI-Led Marketing?",
  subtitle = "Direct senior strategy call. Zero scripted pitch.",
  primaryLabel = "Book a Strategy Call",
  primaryHref = "/book-consultation",
  secondaryLabel = "Estimate Budget",
  secondaryHref = "/tools/budget-estimator",
}: {
  title?: string;
  subtitle?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
}) {
  return (
    <section className="bg-[#ADFF1C] py-14 text-[#090B0E]">
      <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-6 px-5 sm:px-8 lg:flex-row lg:items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-[-0.03em] text-[#090B0E] sm:text-4xl">
            {title}
          </h2>
          <p className="mt-2 text-sm font-medium text-[#090B0E]/80 sm:text-base">{subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href={primaryHref}
            className="inline-flex items-center gap-2 rounded-full bg-[#090B0E] px-6 py-3.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-black"
          >
            {primaryLabel}
            <ArrowUpRight className="h-4 w-4 text-[#ADFF1C]" />
          </Link>
          <Link
            href={secondaryHref}
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#090B0E] px-6 py-3.5 text-sm font-semibold text-[#090B0E] transition-all hover:bg-[#090B0E] hover:text-white"
          >
            {secondaryLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
