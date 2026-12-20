"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, AlertTriangle, XCircle, Info, Loader2, ArrowUpRight } from "lucide-react";

interface Finding {
  category: string;
  check: string;
  status: "PASS" | "WARN" | "FAIL" | "UNAVAILABLE";
  detail: string;
}

interface AuditResult {
  targetUrl: string;
  domain: string;
  status: string;
  scores: {
    technical: number;
    onPage: number;
    aiReadiness: number;
  };
  findings: Finding[];
  manualChecklist: string[];
}

export function WebsiteAuditClient() {
  const [url, setUrl] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AuditResult | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const initialUrl = new URLSearchParams(window.location.search).get("url");
    if (initialUrl) setUrl(initialUrl);
  }, []);

  async function runAudit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/ai/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to complete audit.");
      } else {
        setResult(data);
      }
    } catch {
      setError("Network error while running audit.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={runAudit} className="border border-[#E5E7EB] bg-white p-6 sm:p-8">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="md:col-span-6">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#3D4C5E]">
              Public Website URL *
            </label>
            <input
              required
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://yourcompany.com"
              className="w-full border border-[#E5E7EB] bg-[#F4F4F4] px-4 py-3 text-sm text-[#090B0E] focus:border-[#090B0E] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="md:col-span-4">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#3D4C5E]">
              Work Email (Optional)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="For follow-up manual audit"
              className="w-full border border-[#E5E7EB] bg-[#F4F4F4] px-4 py-3 text-sm text-[#090B0E] focus:border-[#090B0E] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="flex items-end md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 bg-[#090B0E] px-5 py-3 text-sm font-medium text-white hover:bg-[#ADFF1C] hover:text-[#090B0E] disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Run Audit"}
            </button>
          </div>
        </div>
        <p className="mt-3 text-xs text-[#64748B]">
          Security notice: Only public HTTP/HTTPS domains are scanned; private/internal hosts are
          blocked automatically. Automated checks inspect rendered initial HTML and public
          robots.txt.
        </p>
        {error && (
          <p role="alert" className="mt-4 border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
            {error}
          </p>
        )}
      </form>

      {result && (
        <div className="space-y-8">
          {/* Score Summary */}
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { label: "Technical & Mobile Snapshot", score: result.scores.technical },
              { label: "On-Page & Structure Snapshot", score: result.scores.onPage },
              { label: "AI Search & Schema Readiness", score: result.scores.aiReadiness },
            ].map((card) => (
              <div key={card.label} className="border border-[#E5E7EB] bg-white p-6">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
                  {card.label}
                </p>
                <p className="mt-2 text-4xl font-semibold tracking-tight text-[#090B0E]">
                  {card.score}
                  <span className="text-lg font-normal text-[#64748B]">/100</span>
                </p>
              </div>
            ))}
          </div>

          {/* Automated Findings */}
          <div className="border border-[#E5E7EB] bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] pb-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#0F4C45]">
                  Automated Public Checks • {result.domain}
                </p>
                <h2 className="mt-1 text-xl font-semibold text-[#090B0E]">
                  Observed HTML &amp; Crawler Signals
                </h2>
              </div>
              <span className="font-mono text-xs text-[#64748B]">{result.status}</span>
            </div>

            <div className="divide-y divide-[#E5E7EB]">
              {result.findings.map((f, idx) => (
                <div key={idx} className="flex items-start gap-3.5 py-4">
                  {f.status === "PASS" && (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0F4C45]" />
                  )}
                  {f.status === "WARN" && (
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                  )}
                  {f.status === "FAIL" && (
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#BD3F3D]" />
                  )}
                  {f.status === "UNAVAILABLE" && (
                    <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#64748B]" />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[#090B0E]">{f.check}</span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                        {f.category}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#3D4C5E]">{f.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Manual Review Distinction */}
          <div className="border border-[#E5E7EB] bg-[#F4F4F4] p-6 sm:p-8">
            <p className="font-mono text-xs uppercase tracking-wider text-[#BD3F3D]">
              Requires Human Strategist / Platform Data
            </p>
            <h2 className="mt-1 text-xl font-semibold text-[#090B0E]">
              Measurements outside automated HTML inspection
            </h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-[#3D4C5E]">
              {result.manualChecklist.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
            <div className="mt-6">
              <Link
                href="/book-consultation"
                className="inline-flex items-center gap-2 bg-[#090B0E] px-5 py-3 text-sm font-medium text-white hover:bg-[#ADFF1C] hover:text-[#090B0E]"
              >
                Request Full Strategist Audit
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
