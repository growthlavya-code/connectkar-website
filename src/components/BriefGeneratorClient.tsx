"use client";

import React, { useMemo, useState } from "react";
import { Copy, Check, Send, CheckCircle2 } from "lucide-react";

export function BriefGeneratorClient() {
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");
  const [industry, setIndustry] = useState("B2B & SaaS");
  const [targetMarkets, setTargetMarkets] = useState("Mumbai, Bengaluru & Pan-India");
  const [primaryGoal, setPrimaryGoal] = useState("Generate qualified B2B enquiries and improve organic/AI search visibility");
  const [timeline, setTimeline] = useState("Launch within 30–45 days");
  const [capabilities, setCapabilities] = useState<string[]>([
    "Technical SEO & AI Search (GEO/AEO)",
    "Website Design & Next.js Engineering",
  ]);
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [approvedToSubmit, setApprovedToSubmit] = useState(false);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState("");

  const ALL_CAPS = [
    "Marketing & GTM Strategy",
    "Brand Strategy & Identity",
    "Technical SEO & AI Search (GEO/AEO)",
    "Performance Marketing (Google & Meta)",
    "Social Media & Founder Content",
    "Website Design & Next.js Engineering",
    "India Market Entry Marketing",
    "AI Agents & CRM Automation",
  ];

  const toggleCap = (c: string) =>
    setCapabilities((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  const generatedBrief = useMemo(() => {
    return `# PROJECT BRIEF — ${company || "[Company Name]"}
Prepared via ConnectKar AI Project Brief Generator

1. ORGANIZATION & CONTEXT
- Brand / Company: ${company || "Not specified"}
- Website: ${website || "Not provided"}
- Sector / Industry: ${industry}
- Priority Markets: ${targetMarkets}

2. PRIMARY COMMERCIAL OBJECTIVE
${primaryGoal}

3. PRIORITY CAPABILITIES REQUESTED
${capabilities.map((c) => `- ${c}`).join("\n") || "- To be defined in discovery"}

4. TARGET TIMELINE & COLLABORATION
- Desired Launch Horizon: ${timeline}
- Delivery Preference: Remote / Hybrid Strategy Pod with shared reporting

5. SUGGESTED DISCOVERY AGENDA
- Audit current acquisition funnel, technical SEO, and analytics ownership
- Align on ICP messaging, deliverables, and realistic 90-day milestones
- Confirm commercial scope and team governance`;
  }, [company, website, industry, targetMarkets, primaryGoal, timeline, capabilities]);

  async function copyBrief() {
    await navigator.clipboard.writeText(generatedBrief);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function submitBrief(e: React.FormEvent) {
    e.preventDefault();
    if (!approvedToSubmit) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: contactName,
          companyName: company,
          email: contactEmail,
          website,
          industry,
          country: targetMarkets.toLowerCase().includes("india") ? "India" : "International",
          requiredServices: capabilities,
          projectRequirements: generatedBrief,
          leadSource: "AI Project Brief Generator",
        }),
      });
      const data = await res.json();
      if (res.ok) setSubmittedCode(data.leadCode || "CK-BRIEF");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-3.5 rounded-[14px] border border-[#E5E7EB] bg-white p-5 sm:p-6 lg:col-span-6">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#BD3F3D]">
          Step 1 — Quick Brief Inputs
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
              Company
            </label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Acme Technologies"
              className="w-full rounded-[8px] border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-2 text-sm focus:border-[#090B0E] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
              Website URL
            </label>
            <input
              type="text"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://company.com"
              className="w-full rounded-[8px] border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-2 text-sm focus:border-[#090B0E] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
              Industry
            </label>
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full rounded-[8px] border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-2 text-sm focus:border-[#090B0E] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
              Markets
            </label>
            <input
              type="text"
              value={targetMarkets}
              onChange={(e) => setTargetMarkets(e.target.value)}
              className="w-full rounded-[8px] border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-2 text-sm focus:border-[#090B0E] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
              Timeline
            </label>
            <input
              type="text"
              value={timeline}
              onChange={(e) => setTimeline(e.target.value)}
              className="w-full rounded-[8px] border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-2 text-sm focus:border-[#090B0E] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
            Primary Goal
          </label>
          <textarea
            rows={2}
            value={primaryGoal}
            onChange={(e) => setPrimaryGoal(e.target.value)}
            className="w-full rounded-[8px] border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-2 text-sm focus:border-[#090B0E] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
            Capabilities
          </span>
          <div className="flex flex-wrap gap-1.5">
            {ALL_CAPS.map((cap) => {
              const active = capabilities.includes(cap);
              return (
                <button
                  key={cap}
                  type="button"
                  onClick={() => toggleCap(cap)}
                  className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
                    active
                      ? "border-[#090B0E] bg-[#090B0E] text-[#ADFF1C]"
                      : "border-[#E5E7EB] bg-[#F8F9FA] text-[#3D4C5E] hover:border-[#090B0E]"
                  }`}
                >
                  {cap}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="space-y-4 lg:col-span-6">
        <div className="rounded-[14px] border border-[#E5E7EB] bg-white p-5">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-2.5">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0F4C45]">
              Step 2 — Brief Preview
            </span>
            <button
              type="button"
              onClick={copyBrief}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E7EB] px-3 py-1 text-xs font-semibold text-[#090B0E] hover:border-[#090B0E]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#0F4C45]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <pre className="mt-3 max-h-[220px] overflow-auto whitespace-pre-wrap rounded-[8px] bg-[#F8F9FA] p-3.5 font-mono text-[11px] leading-relaxed text-[#24262B]">
            {generatedBrief}
          </pre>
        </div>

        {submittedCode ? (
          <div className="flex items-start gap-3 rounded-[14px] border border-[#0F4C45]/30 bg-white p-5">
            <CheckCircle2 className="mt-0.5 h-5 w-5 text-[#0F4C45]" />
            <div>
              <p className="font-mono text-xs uppercase text-[#0F4C45]">
                Brief Submitted • Ref {submittedCode}
              </p>
              <p className="mt-1 text-sm text-[#090B0E]">
                Your approved project brief is logged in ConnectKar&apos;s CRM.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={submitBrief} className="space-y-3 rounded-[14px] border border-[#E5E7EB] bg-white p-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#BD3F3D]">
              Step 3 — Send To ConnectKar
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                required
                type="text"
                placeholder="Full name *"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="rounded-[8px] border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-2 text-sm focus:border-[#090B0E] focus:bg-white focus:outline-none"
              />
              <input
                required
                type="email"
                placeholder="Work email *"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="rounded-[8px] border border-[#E5E7EB] bg-[#F8F9FA] px-3 py-2 text-sm focus:border-[#090B0E] focus:bg-white focus:outline-none"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-[#4B5563]">
              <input
                type="checkbox"
                required
                checked={approvedToSubmit}
                onChange={(e) => setApprovedToSubmit(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#090B0E]"
              />
              <span>I approve submitting this brief to ConnectKar.</span>
            </label>
            <button
              type="submit"
              disabled={submitting || !approvedToSubmit}
              className="inline-flex items-center gap-2 rounded-full bg-[#090B0E] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#ADFF1C] hover:text-[#090B0E] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {submitting ? "Sending..." : "Submit Approved Brief"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
