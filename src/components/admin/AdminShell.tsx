"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FileText,
  Layers,
  Globe2,
  Briefcase,
  SearchCheck,
  Settings,
  LogOut,
  ExternalLink,
  Moon,
  Sun,
  Menu,
  X,
  Search,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

interface AdminShellProps {
  user: {
    name: string;
    email: string;
    role: string;
  };
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "CRM & Pipeline", href: "/admin/crm", icon: Users },
  { label: "Blog CMS", href: "/admin/blog", icon: FileText },
  { label: "Services & AI", href: "/admin/services", icon: Layers },
  { label: "Markets & Cities", href: "/admin/markets", icon: Globe2 },
  { label: "Work & Resources", href: "/admin/work", icon: Briefcase },
  { label: "SEO, Redirects & Sitemaps", href: "/admin/seo", icon: SearchCheck },
  { label: "Settings, Media & Users", href: "/admin/settings", icon: Settings },
];

export function AdminShell({ user, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [dark, setDark] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  function handleQuickSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchTerm.toLowerCase().trim();
    if (!q) return;
    if (q.includes("lead") || q.includes("crm") || q.includes("client")) router.push("/admin/crm");
    else if (q.includes("blog") || q.includes("post") || q.includes("article")) router.push("/admin/blog");
    else if (q.includes("seo") || q.includes("sitemap") || q.includes("redirect")) router.push("/admin/seo");
    else if (q.includes("service") || q.includes("ai")) router.push("/admin/services");
    else if (q.includes("city") || q.includes("mumbai") || q.includes("market")) router.push("/admin/markets");
    else router.push("/admin/settings");
  }

  return (
    <div
      className={`min-h-screen ${
        dark ? "bg-[#0E0F12] text-[#F4F5F7]" : "bg-[#F4F3EE] text-[#111214]"
      }`}
    >
      {/* Top Bar */}
      <header
        className={`sticky top-0 z-30 flex h-14 items-center justify-between border-b px-4 ${
          dark ? "border-[#23262E] bg-[#14161B]" : "border-[#E5E3DC] bg-[#111214] text-white"
        }`}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle admin menu"
            className="p-1.5 text-neutral-300 hover:text-white lg:hidden"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link href="/admin" className="flex items-center gap-2">
            <BrandMark brandName="ConnectKar" inverted />
            <span className="hidden rounded bg-[#D94326] px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white sm:inline">
              Admin
            </span>
          </Link>
        </div>

        <form onSubmit={handleQuickSearch} className="hidden max-w-md flex-1 px-6 md:block">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Jump to module (leads, blog, seo, sitemap, services, settings)..."
              className="w-full rounded border border-[#2C3039] bg-[#1D2027] py-1.5 pl-9 pr-3 text-xs text-white placeholder:text-neutral-400 focus:border-[#D94326] focus:outline-none"
            />
          </div>
        </form>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            target="_blank"
            className="hidden items-center gap-1 rounded border border-[#2C3039] px-2.5 py-1 text-xs text-neutral-200 hover:border-white sm:inline-flex"
          >
            Live Site
            <ExternalLink className="h-3 w-3" />
          </Link>
          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            aria-label="Toggle dark mode"
            className="rounded border border-[#2C3039] p-1.5 text-neutral-300 hover:text-white"
          >
            {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
          <div className="hidden text-right text-[11px] sm:block">
            <p className="font-medium leading-none text-white">{user.name}</p>
            <p className="mt-0.5 font-mono text-[10px] text-[#D94326]">{user.role}</p>
          </div>
          <button
            type="button"
            onClick={signOut}
            title="Sign out"
            className="inline-flex items-center gap-1 rounded border border-[#2C3039] px-2.5 py-1.5 text-xs text-neutral-300 hover:border-[#D94326] hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? "fixed inset-y-14 left-0 z-30 block" : "hidden"
          } w-64 shrink-0 border-r lg:sticky lg:top-14 lg:block lg:h-[calc(100vh-3.5rem)] ${
            dark ? "border-[#23262E] bg-[#14161B]" : "border-[#E5E3DC] bg-[#FFFFFF]"
          }`}
        >
          <nav aria-label="Admin Navigation" className="flex h-full flex-col justify-between p-3">
            <ul className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname?.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-2.5 rounded px-3 py-2 text-[0.84rem] font-medium transition-colors ${
                        active
                          ? "bg-[#111214] text-white"
                          : dark
                          ? "text-neutral-300 hover:bg-[#1E2129] hover:text-white"
                          : "text-[#52565E] hover:bg-[#F3F1EB] hover:text-[#111214]"
                      }`}
                    >
                      <Icon className={`h-4 w-4 ${active ? "text-[#D94326]" : ""}`} />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div
              className={`rounded border p-3 text-[11px] ${
                dark ? "border-[#23262E] bg-[#1A1D24] text-neutral-400" : "border-[#E5E3DC] bg-[#FAF9F6] text-[#52565E]"
              }`}
            >
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#D94326]">
                Quick Actions
              </p>
              <div className="mt-2 flex flex-col gap-1.5">
                <Link href="/admin/blog/new" className="hover:underline">
                  + New Blog Article
                </Link>
                <Link href="/admin/crm" className="hover:underline">
                  + View Sales Pipeline
                </Link>
                <Link href="/sitemap.xml" target="_blank" className="hover:underline">
                  ↗ Inspect Live XML Sitemap
                </Link>
              </div>
            </div>
          </nav>
        </aside>

        {/* Main Workspace */}
        <div className="min-w-0 flex-1 p-5 sm:p-8">{children}</div>
      </div>
    </div>
  );
}
