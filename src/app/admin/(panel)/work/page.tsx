"use client";

import React, { useEffect, useState } from "react";
import { Plus } from "lucide-react";

interface CaseStudyRow {
  id: string;
  slug: string;
  title: string;
  clientName: string;
  industry: string;
  isVerifiedMetrics: boolean;
  isSamplePlaceholder: boolean;
  published: boolean;
}

interface TestimonialRow {
  id: string;
  quote: string;
  authorName: string;
  company: string;
  approved: boolean;
  isPlaceholder: boolean;
}

interface GlossaryRow {
  id: string;
  slug: string;
  term: string;
  category: string;
}

interface FaqRow {
  id: string;
  question: string;
  category: string;
}

export default function AdminWorkResourcesPage() {
  const [caseStudies, setCaseStudies] = useState<CaseStudyRow[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialRow[]>([]);
  const [glossary, setGlossary] = useState<GlossaryRow[]>([]);
  const [faqs, setFaqs] = useState<FaqRow[]>([]);

  const [newQuote, setNewQuote] = useState("");
  const [newAuthor, setNewAuthor] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newTerm, setNewTerm] = useState("");
  const [newDef, setNewDef] = useState("");
  const [newFaqQ, setNewFaqQ] = useState("");
  const [newFaqA, setNewFaqA] = useState("");

  async function load() {
    const res = await fetch("/api/admin/work");
    if (res.ok) {
      const d = await res.json();
      setCaseStudies(d.caseStudies || []);
      setTestimonials(d.testimonials || []);
      setGlossary(d.glossary || []);
      setFaqs(d.faqs || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleCaseVerified(cs: CaseStudyRow) {
    await fetch("/api/admin/work", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "caseStudy",
        id: cs.id,
        published: cs.published,
        featured: true,
        isVerifiedMetrics: !cs.isVerifiedMetrics,
        isSamplePlaceholder: cs.isVerifiedMetrics,
        clientName: cs.clientName,
        title: cs.title,
      }),
    });
    load();
  }

  async function toggleTestimonialApproval(t: TestimonialRow) {
    await fetch("/api/admin/work", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "testimonial",
        id: t.id,
        approved: !t.approved,
        isPlaceholder: false,
        quote: t.quote,
        authorName: t.authorName,
        company: t.company,
      }),
    });
    load();
  }

  async function addTestimonial(e: React.FormEvent) {
    e.preventDefault();
    if (!newQuote.trim() || !newAuthor.trim()) return;
    await fetch("/api/admin/work", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "testimonial",
        quote: newQuote,
        authorName: newAuthor,
        company: newCompany,
        approved: true,
        isPlaceholder: false,
      }),
    });
    setNewQuote("");
    setNewAuthor("");
    setNewCompany("");
    load();
  }

  async function addGlossary(e: React.FormEvent) {
    e.preventDefault();
    if (!newTerm.trim()) return;
    await fetch("/api/admin/work", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "glossary",
        term: newTerm,
        shortDefinition: newDef,
        explanation: newDef,
      }),
    });
    setNewTerm("");
    setNewDef("");
    load();
  }

  async function addFaq(e: React.FormEvent) {
    e.preventDefault();
    if (!newFaqQ.trim() || !newFaqA.trim()) return;
    await fetch("/api/admin/work", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "faq", question: newFaqQ, answer: newFaqA }),
    });
    setNewFaqQ("");
    setNewFaqA("");
    load();
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
          Case Studies, Testimonials, Glossary &amp; FAQs
        </p>
        <h1 className="mt-1 text-2xl font-semibold">Trust Proof &amp; Knowledge Management</h1>
      </div>

      {/* Case Studies */}
      <section className="space-y-3 border border-[#E5E3DC] bg-white p-6 text-[#111214]">
        <h2 className="text-base font-semibold">Case Studies &amp; Verification Status</h2>
        {caseStudies.map((cs) => (
          <div
            key={cs.id}
            className="flex flex-wrap items-center justify-between gap-3 border border-[#E5E3DC] bg-[#FAF9F6] p-4 text-xs"
          >
            <div>
              <p className="font-semibold">{cs.title}</p>
              <p className="text-[#767B84]">
                {cs.clientName} • {cs.industry}
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleCaseVerified(cs)}
              className={`px-3 py-1.5 font-mono text-[10px] font-semibold ${
                cs.isVerifiedMetrics
                  ? "bg-emerald-100 text-[#0F4C45]"
                  : "bg-amber-100 text-amber-900"
              }`}
            >
              {cs.isVerifiedMetrics ? "VERIFIED CLIENT CASE" : "TEMPLATE PLACEHOLDER"}
            </button>
          </div>
        ))}
      </section>

      {/* Testimonials */}
      <section className="space-y-4 border border-[#E5E3DC] bg-white p-6 text-[#111214]">
        <h2 className="text-base font-semibold">Client Testimonials (Approved Only on Homepage)</h2>
        <form onSubmit={addTestimonial} className="grid gap-3 md:grid-cols-4">
          <input
            required
            type="text"
            placeholder="Verified Client Quote *"
            value={newQuote}
            onChange={(e) => setNewQuote(e.target.value)}
            className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs md:col-span-2"
          />
          <input
            required
            type="text"
            placeholder="Client Name *"
            value={newAuthor}
            onChange={(e) => setNewAuthor(e.target.value)}
            className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs"
          />
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Company"
              value={newCompany}
              onChange={(e) => setNewCompany(e.target.value)}
              className="flex-1 border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs"
            />
            <button type="submit" className="bg-[#111214] px-3 py-2 text-xs font-semibold text-white">
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </form>

        <div className="space-y-2.5">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="flex flex-wrap items-center justify-between gap-3 border border-[#E5E3DC] bg-[#FAF9F6] p-4 text-xs"
            >
              <div className="max-w-2xl">
                <p>&ldquo;{t.quote}&rdquo;</p>
                <p className="mt-1 text-[#767B84]">
                  — {t.authorName}, {t.company}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleTestimonialApproval(t)}
                className={`px-3 py-1 font-mono text-[10px] font-semibold ${
                  t.approved ? "bg-[#0F4C45] text-white" : "bg-neutral-200 text-[#52565E]"
                }`}
              >
                {t.approved ? "APPROVED LIVE" : "PENDING APPROVAL"}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Glossary & FAQs */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="space-y-4 border border-[#E5E3DC] bg-white p-6 text-[#111214]">
          <h2 className="text-base font-semibold">Emerging Marketing Glossary ({glossary.length})</h2>
          <form onSubmit={addGlossary} className="space-y-2">
            <input
              required
              type="text"
              placeholder="Term (e.g., Agentic Commerce)"
              value={newTerm}
              onChange={(e) => setNewTerm(e.target.value)}
              className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <input
                required
                type="text"
                placeholder="Short factual definition..."
                value={newDef}
                onChange={(e) => setNewDef(e.target.value)}
                className="flex-1 border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs"
              />
              <button type="submit" className="bg-[#111214] px-3.5 py-2 text-xs font-semibold text-white">
                Add
              </button>
            </div>
          </form>
          <div className="max-h-56 space-y-1.5 overflow-y-auto text-xs">
            {glossary.map((g) => (
              <div key={g.id} className="flex justify-between border-b border-[#F3F1EB] py-1.5">
                <span className="font-medium">{g.term}</span>
                <span className="font-mono text-[10px] text-[#767B84]">{g.category}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4 border border-[#E5E3DC] bg-white p-6 text-[#111214]">
          <h2 className="text-base font-semibold">Global AEO FAQs ({faqs.length})</h2>
          <form onSubmit={addFaq} className="space-y-2">
            <input
              required
              type="text"
              placeholder="Question..."
              value={newFaqQ}
              onChange={(e) => setNewFaqQ(e.target.value)}
              className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs"
            />
            <div className="flex gap-2">
              <input
                required
                type="text"
                placeholder="Concise factual answer..."
                value={newFaqA}
                onChange={(e) => setNewFaqA(e.target.value)}
                className="flex-1 border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs"
              />
              <button type="submit" className="bg-[#111214] px-3.5 py-2 text-xs font-semibold text-white">
                Add
              </button>
            </div>
          </form>
          <div className="max-h-56 space-y-1.5 overflow-y-auto text-xs">
            {faqs.map((f) => (
              <div key={f.id} className="border-b border-[#F3F1EB] py-1.5">
                <p className="font-medium">{f.question}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
