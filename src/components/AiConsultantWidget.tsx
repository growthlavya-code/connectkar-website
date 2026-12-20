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
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "I could not reach the assistant right now. You can book a strategy call directly.",
          links: [{ label: "Book a Strategy Call", href: "/book-consultation" }],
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
          className="inline-flex items-center gap-2.5 border border-[#111214] bg-[#111214] px-4 py-3 text-sm font-medium text-[#FAF9F6] shadow-xl transition-colors hover:border-[#D94326] hover:bg-[#D94326]"
        >
          <Sparkles className="h-4 w-4" />
          <span>AI Marketing Consultant</span>
        </button>
      ) : (
        <div className="flex h-[520px] w-[360px] max-w-[calc(100vw-2rem)] flex-col border border-[#111214] bg-[#FFFFFF] shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#26282E] bg-[#111214] px-4 py-3 text-[#FAF9F6]">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold">
                <MessageSquare className="h-4 w-4 text-[#D94326]" />
                ConnectKar AI Assistant
              </div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#A1A6B0]">
                AI-Powered • Grounded in Approved Services
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI Assistant"
              className="p-1 text-[#A1A6B0] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#FAF9F6] p-4">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[90%] whitespace-pre-line px-3.5 py-2.5 text-[0.84rem] leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#111214] text-[#FAF9F6]"
                      : "border border-[#E5E3DC] bg-white text-[#111214]"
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
                        className="inline-flex items-center gap-1 border border-[#E5E3DC] bg-white px-2.5 py-1 text-xs font-medium text-[#111214] hover:border-[#D94326] hover:text-[#D94326]"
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
                <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[#767B84]">
                  Suggested Questions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_PROMPTS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => sendQuery(p)}
                      className="border border-[#E5E3DC] bg-white px-2.5 py-1.5 text-left text-xs text-[#52565E] hover:border-[#111214] hover:text-[#111214]"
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
            className="flex items-center gap-2 border-t border-[#E5E3DC] bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about services, markets, or scope..."
              className="flex-1 border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs text-[#111214] focus:border-[#111214] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="inline-flex h-9 w-9 items-center justify-center bg-[#111214] text-white hover:bg-[#D94326] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
