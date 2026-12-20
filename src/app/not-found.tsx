import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-[1360px] flex-col justify-center px-5 py-24 sm:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#D94326]">
        404 — Page Not Found
      </p>
      <h1 className="mt-4 max-w-2xl text-4xl font-semibold tracking-[-0.035em] text-[#111214] sm:text-6xl">
        That page has moved or does not exist.
      </h1>
      <p className="mt-5 max-w-xl text-base leading-relaxed text-[#52565E]">
        Explore our confirmed marketing and AI growth services, priority India and international
        markets, or speak directly with our strategy team.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-[#111214] px-6 py-3 text-sm font-medium text-white hover:bg-[#D94326]"
        >
          Return Home
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/services"
          className="border border-[#111214] px-6 py-3 text-sm font-medium text-[#111214] hover:bg-[#111214] hover:text-white"
        >
          Explore Services
        </Link>
        <Link
          href="/contact"
          className="border border-[#E5E3DC] bg-white px-6 py-3 text-sm font-medium text-[#52565E] hover:text-[#111214]"
        >
          Contact Us
        </Link>
      </div>
    </section>
  );
}
