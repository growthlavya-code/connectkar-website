"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, ArrowRight, Loader2 } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@connectkar.com");
  const [password, setPassword] = useState("ConnectKar@2026");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F3F1EB] px-4 py-12">
      <div className="w-full max-w-md border border-[#E5E3DC] bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between border-b border-[#E5E3DC] pb-5">
          <BrandMark brandName="ConnectKar" />
          <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#767B84]">
            <Lock className="h-3 w-3" />
            Staff Portal
          </span>
        </div>

        <h1 className="mt-6 text-2xl font-semibold tracking-tight text-[#111214]">
          Sign in to Business Admin
        </h1>
        <p className="mt-1.5 text-xs text-[#52565E]">
          Role-based access to CRM, Blog CMS, SEO Manager, Sitemaps, and Website Settings.
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#52565E]">Work Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#111214] focus:border-[#111214] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#52565E]">Password</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#111214] focus:border-[#111214] focus:bg-white focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 bg-[#111214] px-5 py-3 text-sm font-medium text-white hover:bg-[#D94326] disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign In"}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        <div className="mt-6 border-t border-[#E5E3DC] pt-4 text-[11px] text-[#767B84]">
          <p className="font-mono uppercase tracking-wider text-[#52565E]">Seeded Dev Accounts</p>
          <p className="mt-1">Super Admin: admin@connectkar.com / ConnectKar@2026</p>
          <p>SEO Manager: seo@connectkar.com • Editor: editor@connectkar.com</p>
          <Link href="/" className="mt-3 inline-block text-[#D94326] hover:underline">
            ← Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
