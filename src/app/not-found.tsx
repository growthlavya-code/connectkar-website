import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SeoxSparkIcon } from "@/components/BrandMark";

export default function NotFound() {
  return (
    <section className="seox-dark-canvas flex min-h-[75vh] items-center py-24 text-white">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-[#ADFF1C]">
          <SeoxSparkIcon className="h-3.5 w-3.5" />
          404 — Page Not Found
        </span>
        <h1 className="mt-4 max-w-2xl text-4xl font-bold leading-[1.06] tracking-[-0.035em] text-white sm:text-6xl">
          That Page Moved Or Does Not Exist.
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-white/75">
          Explore our 24 AI-led marketing services, India &amp; global growth hubs, or jump straight
          to a free website audit.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="seox-btn-lime px-6 py-3 text-sm">
            Return Home
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-all hover:border-[#ADFF1C] hover:text-[#ADFF1C]"
          >
            Explore 24 Services
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-medium text-white/80 hover:border-white hover:text-white"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
}
