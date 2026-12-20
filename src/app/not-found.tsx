import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-[1360px] flex-col justify-center px-5 py-24 sm:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#BD3F3D]">
        404 — Page Not Found
      </p>
      <h1 className="mt-4 max-w-2xl text-4xl font-semibold tracking-[-0.035em] text-[#090B0E] sm:text-6xl">
        That page has moved or does not exist.
      </h1>
      <p className="mt-5 max-w-xl text-base leading-relaxed text-[#3D4C5E]">
        Explore our confirmed marketing and AI growth services, priority India and international
        markets, or speak directly with our strategy team.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-[#090B0E] px-6 py-3 text-sm font-medium text-white hover:bg-[#ADFF1C] hover:text-[#090B0E]"
        >
          Return Home
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/services"
          className="border border-[#090B0E] px-6 py-3 text-sm font-medium text-[#090B0E] hover:bg-[#090B0E] hover:text-white"
        >
          Explore Services
        </Link>
        <Link
          href="/contact"
          className="border border-[#E5E7EB] bg-white px-6 py-3 text-sm font-medium text-[#3D4C5E] hover:text-[#090B0E]"
        >
          Contact Us
        </Link>
      </div>
    </section>
  );
}
