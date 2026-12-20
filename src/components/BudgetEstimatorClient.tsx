"use client";

import React, { useMemo, useState } from "react";
import { Check, ArrowRight, CheckCircle2 } from "lucide-react";
import { formatInr, formatUsd } from "@/lib/utils";

export interface BudgetRuleItem {
  id: string;
  serviceSlug: string;
  serviceName: string;
  category: string;
  minMonthlyInr: number;
  maxMonthlyInr: number;
  minMonthlyUsd: number;
  maxMonthlyUsd: number;
  description: string;
}

export function BudgetEstimatorClient({ rules }: { rules: BudgetRuleItem[] }) {
  const [market, setMarket] = useState<"INDIA" | "INTERNATIONAL">("INDIA");
  const [durationMonths, setDurationMonths] = useState(6);
  const [industry, setIndustry] = useState("B2B & SaaS");
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([
    rules[0]?.serviceSlug || "",
    rules[2]?.serviceSlug || "",
  ]);

  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadCompany, setLeadCompany] = useState("");
  const [submittedCode, setSubmittedCode] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const toggle = (slug: string) => {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const totals = useMemo(() => {
    const chosen = rules.filter((r) => selectedSlugs.includes(r.serviceSlug));
    const minMonthly = chosen.reduce(
      (acc, r) => acc + (market === "INDIA" ? r.minMonthlyInr : r.minMonthlyUsd),
      0
    );
    const maxMonthly = chosen.reduce(
      (acc, r) => acc + (market === "INDIA" ? r.maxMonthlyInr : r.maxMonthlyUsd),
      0
    );
    return {
      chosen,
      minMonthly,
      maxMonthly,
      minTotal: minMonthly * durationMonths,
      maxTotal: maxMonthly * durationMonths,
    };
  }, [rules, selectedSlugs, market, durationMonths]);

  const fmt = (n: number) => (market === "INDIA" ? formatInr(n) : formatUsd(n));

  async function submitEstimate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const budgetText = `${fmt(totals.minMonthly)} – ${fmt(totals.maxMonthly)} / month (${durationMonths} mo indicative)`;
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: leadName,
          companyName: leadCompany,
          email: leadEmail,
          country: market === "INDIA" ? "India" : "International",
          industry,
          requiredServices: totals.chosen.map((c) => c.serviceName),
          estimatedBudget: budgetText,
          estimatedValueInr:
            market === "INDIA"
              ? Math.round((totals.minMonthly + totals.maxMonthly) / 2)
              : Math.round(((totals.minMonthly + totals.maxMonthly) / 2) * 85),
          projectRequirements: `Submitted via Marketing Budget Estimator. Duration: ${durationMonths} months. Indicative range: ${budgetText}.`,
          leadSource: "Marketing Budget Estimator",
        }),
      });
      const data = await res.json();
      if (res.ok) setSubmittedCode(data.leadCode || "CK-ESTIMATE");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-10 pb-20 lg:grid-cols-12">
      <div className="space-y-8 lg:col-span-7">
        {/* Market & Duration Controls */}
        <div className="grid gap-4 border border-[#E5E7EB] bg-white p-6 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
              Target Market
            </label>
            <div className="flex border border-[#E5E7EB]">
              <button
                type="button"
                onClick={() => setMarket("INDIA")}
                className={`flex-1 py-2 text-xs font-semibold ${
                  market === "INDIA" ? "bg-[#090B0E] text-white" : "bg-[#F4F4F4] text-[#3D4C5E]"
                }`}
              >
                India (INR)
              </button>
              <button
                type="button"
                onClick={() => setMarket("INTERNATIONAL")}
                className={`flex-1 py-2 text-xs font-semibold ${
                  market === "INTERNATIONAL"
                    ? "bg-[#090B0E] text-white"
                    : "bg-[#F4F4F4] text-[#3D4C5E]"
                }`}
              >
                Global (USD)
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
              Industry
            </label>
            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full border border-[#E5E7EB] bg-[#F4F4F4] px-3 py-2 text-xs text-[#090B0E]"
            >
              <option>B2B &amp; SaaS</option>
              <option>D2C &amp; E-Commerce</option>
              <option>FinTech &amp; BFSI</option>
              <option>Healthcare</option>
              <option>Education &amp; EdTech</option>
              <option>Real Estate</option>
              <option>International Entering India</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
              Horizon: {durationMonths} Months
            </label>
            <input
              type="range"
              min={3}
              max={12}
              step={3}
              value={durationMonths}
              onChange={(e) => setDurationMonths(Number(e.target.value))}
              className="mt-2 w-full accent-[#090B0E]"
            />
          </div>
        </div>

        {/* Service Selector */}
        <div className="space-y-3">
          <p className="font-mono text-xs uppercase tracking-wider text-[#64748B]">
            Select Required Capabilities
          </p>
          {rules.map((r) => {
            const active = selectedSlugs.includes(r.serviceSlug);
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => toggle(r.serviceSlug)}
                className={`flex w-full items-start justify-between border p-5 text-left transition-colors ${
                  active
                    ? "border-[#090B0E] bg-white"
                    : "border-[#E5E7EB] bg-[#F4F4F4] hover:border-[#9CA0A8]"
                }`}
              >
                <div className="flex items-start gap-3.5 pr-4">
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border ${
                      active
                        ? "border-[#090B0E] bg-[#090B0E] text-white"
                        : "border-[#C5C7CE] bg-white"
                    }`}
                  >
                    {active && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[#090B0E]">{r.serviceName}</p>
                    <p className="mt-1 text-xs text-[#3D4C5E]">{r.description}</p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-xs text-[#3D4C5E]">
                  {market === "INDIA"
                    ? `${formatInr(r.minMonthlyInr)}–${formatInr(r.maxMonthlyInr)}`
                    : `${formatUsd(r.minMonthlyUsd)}–${formatUsd(r.maxMonthlyUsd)}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Summary & CRM Handoff */}
      <div className="lg:col-span-5">
        <div className="sticky top-24 border border-[#090B0E] bg-[#090B0E] p-7 text-[#F4F4F4]">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#BD3F3D]">
            Indicative Planning Estimate
          </p>
          <p className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            {totals.chosen.length ? `${fmt(totals.minMonthly)} – ${fmt(totals.maxMonthly)}` : "Select services"}
          </p>
          <p className="mt-1 font-mono text-xs text-[#A7ACB5]">
            Estimated monthly agency retainer (excluding paid media ad spend)
          </p>

          {totals.chosen.length > 0 && (
            <div className="mt-5 border-t border-[#2A2D34] pt-4 text-xs text-[#C7CBD3]">
              <div className="flex justify-between py-1">
                <span>{durationMonths}-Month Planning Horizon</span>
                <span className="font-mono font-semibold text-white">
                  {fmt(totals.minTotal)} – {fmt(totals.maxTotal)}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span>Selected Capabilities</span>
                <span className="font-mono">{totals.chosen.length}</span>
              </div>
            </div>
          )}

          <p className="mt-4 border border-[#2A2D34] bg-[#1A1C20] p-3 text-[11px] leading-relaxed text-[#A7ACB5]">
            Disclaimer: Indicative ranges are calculated from ConnectKar&apos;s editable pricing
            guidelines and do not constitute a binding quote. Final investment is confirmed after
            scope discovery.
          </p>

          {submittedCode ? (
            <div className="mt-6 flex items-start gap-3 border border-[#0F4C45] bg-[#0F4C45]/20 p-4 text-xs">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <div>
                <p className="font-semibold text-white">Estimate logged ({submittedCode})</p>
                <p className="mt-1 text-[#C7CBD3]">
                  Our strategy team has received your selected scope and will prepare a tailored
                  proposal.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={submitEstimate} className="mt-6 space-y-3 border-t border-[#2A2D34] pt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-white">
                Request Exact Scope Proposal
              </p>
              <input
                required
                type="text"
                placeholder="Your full name"
                value={leadName}
                onChange={(e) => setLeadName(e.target.value)}
                className="w-full border border-[#32353D] bg-[#1A1C20] px-3.5 py-2.5 text-xs text-white placeholder:text-[#828791]"
              />
              <input
                type="text"
                placeholder="Company name"
                value={leadCompany}
                onChange={(e) => setLeadCompany(e.target.value)}
                className="w-full border border-[#32353D] bg-[#1A1C20] px-3.5 py-2.5 text-xs text-white placeholder:text-[#828791]"
              />
              <input
                required
                type="email"
                placeholder="Work email"
                value={leadEmail}
                onChange={(e) => setLeadEmail(e.target.value)}
                className="w-full border border-[#32353D] bg-[#1A1C20] px-3.5 py-2.5 text-xs text-white placeholder:text-[#828791]"
              />
              <button
                type="submit"
                disabled={submitting || !totals.chosen.length}
                className="inline-flex w-full items-center justify-center gap-2 bg-[#ADFF1C] text-[#090B0E] px-5 py-3 text-xs font-semibold  hover:bg-[#C6FF63] disabled:opacity-50"
              >
                {submitting ? "Sending..." : "Send Scope to ConnectKar"}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
