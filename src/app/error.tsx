"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="mx-auto flex min-h-[65vh] max-w-[1360px] flex-col justify-center px-5 py-24 sm:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#BD3F3D]">
        System Error
      </p>
      <h1 className="mt-4 text-4xl font-semibold tracking-[-0.03em] text-[#090B0E]">
        Something went wrong loading this page.
      </h1>
      <p className="mt-3 max-w-lg text-sm text-[#3D4C5E]">
        Please try refreshing the view or return to the ConnectKar homepage.
      </p>
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={reset}
          className="bg-[#090B0E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#ADFF1C] hover:text-[#090B0E]"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="border border-[#090B0E] px-5 py-2.5 text-sm font-medium text-[#090B0E]"
        >
          Return Home
        </Link>
      </div>
    </section>
  );
}
