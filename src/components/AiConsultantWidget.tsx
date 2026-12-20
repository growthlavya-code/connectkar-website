"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageSquare, X, Send, Sparkles, ArrowUpRight } from "lucide-react";

interface ChatMessage {
  role: "assistant" | "user";
  text: string;
  links?: Array<{ label: string; href: string }>;
}

const STARTER_PROMPTS = [
  "Compare SEO, AEO & GEO services",
  "How do you work with Mumbai or Bengaluru clients?",
  "Can foreign brands enter India with ConnectKar?",
  "Estimate a monthly marketing budget",
];

export function AiConsultantWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hello — I am ConnectKar's AI Marketing Assistant, grounded strictly in ConnectKar's approved services and company information. I do not invent custom pricing or guarantees. How can I help you navigate our capabilities?",
      links: [
        { label: "Explore Services", href: "/services" },
        { label: "Website Audit Tool", href: "/tools/website-audit" },
      ],
    },
  ]);

  if (pathname?.startsWith("/admin")) return null;

  function localGroundedFallback(query: string): {
    reply: string;
    links: Array<{ label: string; href: string }>;
  } {
    const q = query.toLowerCase();
    if (q.includes("price") || q.includes("cost") || q.includes("budget") || q.includes("quote")) {
      return {
        reply:
          "I am ConnectKar's AI Marketing Assistant. I do not invent custom pricing or binding quotes—you can explore indicative INR/USD monthly ranges in our Interactive Budget Estimator or request a tailored proposal.",
        links: [
          { label: "Budget Estimator", href: "/tools/budget-estimator" },
          { label: "Request Proposal", href: "/request-proposal" },
        ],
      };
    }
    if (q.includes("seo") || q.includes("aeo") || q.includes("geo") || q.includes("ai search")) {
      return {
        reply:
          "ConnectKar delivers Technical & Local SEO alongside our consolidated AI Search Optimization Hub (GEO, AEO & Entity SEO) for Google AI Overviews, ChatGPT, Perplexity, and Gemini—without artificial ranking guarantees.",
        links: [
          { label: "AI Search (GEO & AEO)", href: "/services/ai-search-optimization" },
          { label: "Technical SEO", href: "/services/search-engine-optimization" },
        ],
      };
    }
    if (q.includes("mumbai") || q.includes("bengaluru") || q.includes("bangalore") || q.includes("chennai")) {
      return {
        reply:
          "ConnectKar serves Mumbai, Bengaluru, Chennai, Delhi NCR, Hyderabad, and Pune through structured remote and hybrid delivery models with senior strategy pods.",
        links: [
          { label: "Mumbai", href: "/locations/mumbai" },
          { label: "Bengaluru", href: "/locations/bengaluru" },
          { label: "Chennai", href: "/locations/chennai" },
        ],
      };
    }
    if (q.includes("india") || q.includes("foreign") || q.includes("us") || q.includes("uk") || q.includes("uae")) {
      return {
        reply:
          "ConnectKar partners with international businesses (US, UK, UAE, Canada, Australia, Singapore) for India-based digital growth, Next.js engineering, and dedicated India Market Entry marketing.",
        links: [
          { label: "International Hub", href: "/international" },
          { label: "India Market Entry", href: "/services/india-market-entry-marketing" },
        ],
      };
    }
    return {
      reply:
        "ConnectKar — \"Connecting brands with the right people, through the right strategy.\" Explore our confirmed services (Digital Marketing, Brand Strategy, SEO, GEO/AEO, Performance Ads, Next.js Engineering, AI Agents & Automation), estimate budgets, or prepare a project brief.",
      links: [
        { label: "All Services", href: "/services" },
        { label: "Project Brief Generator", href: "/tools/brief-generator" },
        { label: "Book a Strategy Call", href: "/book-consultation" },
      ],
    };
  }

  async function sendQuery(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/ai/consultant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      if (!res.ok) throw new Error("Static fallback");
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply || data.error || "Please contact our strategy team directly.",
          links: data.suggestedLinks || [],
        },
      ]);
    } catch {
      const fb = localGroundedFallback(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: fb.reply,
          links: fb.links,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open ConnectKar AI Marketing Assistant"
          className="inline-flex items-center gap-2.5 rounded-full border border-[#ADFF1C]/40 bg-[#090B0E] px-5 py-3 text-sm font-semibold text-white shadow-xl transition-all hover:-translate-y-0.5 hover:bg-[#ADFF1C] hover:text-[#090B0E]"
        >
          <Sparkles className="h-4 w-4 text-[#ADFF1C] group-hover:text-[#090B0E]" />
          <span>AI Marketing Consultant</span>
        </button>
      ) : (
        <div className="flex h-[520px] w-[360px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-[12px] border border-[#090B0E] bg-[#FFFFFF] shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 bg-[#090B0E] px-4 py-3.5 text-white">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold">
                <MessageSquare className="h-4 w-4 text-[#ADFF1C]" />
                ConnectKar AI Assistant
              </div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-white/60">
                AI-Powered • Grounded in Approved Services
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI Assistant"
              className="rounded-full p-1 text-white/70 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#F4F4F4] p-4">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[90%] whitespace-pre-line px-3.5 py-2.5 text-[0.84rem] leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#090B0E] text-[#F4F4F4]"
                      : "border border-[#E5E7EB] bg-white text-[#090B0E]"
                  }`}
                >
                  {m.text}
                </div>
                {m.links && m.links.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.links.map((l) => (
                      <Link
                        key={l.href}
                        href={l.href}
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1 border border-[#E5E7EB] bg-white px-2.5 py-1 text-xs font-medium text-[#090B0E] hover:border-[#090B0E] hover:text-[#BD3F3D]"
                      >
                        {l.label}
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {messages.length === 1 && (
              <div className="pt-2">
                <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                  Suggested Questions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_PROMPTS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => sendQuery(p)}
                      className="border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-left text-xs text-[#3D4C5E] hover:border-[#090B0E] hover:text-[#090B0E]"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuery(input);
            }}
            className="flex items-center gap-2 border-t border-[#E5E7EB] bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about services, markets, or scope..."
              className="flex-1 border border-[#E5E7EB] bg-[#F4F4F4] px-3 py-2 text-xs text-[#090B0E] focus:border-[#090B0E] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="inline-flex h-9 w-9 items-center justify-center bg-[#090B0E] text-white hover:bg-[#ADFF1C] hover:text-[#090B0E] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
