"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

export function HeroAuditBar() {
  const router = useRouter();
  const [url, setUrl] = useState("");

  function handleAudit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = url.trim();
    if (cleaned) {
      router.push(`/tools/website-audit?url=${encodeURIComponent(cleaned)}`);
    } else {
      router.push("/tools/website-audit");
    }
  }

  return (
    <form
      onSubmit={handleAudit}
      className="mt-8 flex max-w-xl flex-col gap-2.5 rounded-[28px] border border-white/15 bg-[#232323] p-2 sm:flex-row sm:items-center sm:rounded-full"
    >
      <input
        type="text"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="Audit Your Website (e.g., https://yourcompany.com)"
        aria-label="Website URL for marketing and AI search audit"
        className="flex-1 bg-transparent px-4 py-2.5 text-sm text-white placeholder:text-white/55 focus:outline-none"
      />
      <button
        type="submit"
        className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white px-7 py-3 text-sm font-semibold text-[#090B0E] transition-all hover:bg-[#ADFF1C]"
      >
        Audit
        <ArrowUpRight className="h-4 w-4" />
      </button>
    </form>
  );
}
