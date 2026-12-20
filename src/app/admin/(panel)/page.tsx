import Link from "next/link";
import { ArrowUpRight, Users, FileText, SearchCheck, Layers, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { runInternalSeoAudit } from "@/lib/seo-audit";
import { formatInr } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [leads, clients, services, posts, locations, intlMarkets, aiLogs, recentActivity, seoAudit] =
    await Promise.all([
      prisma.lead.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.client.findMany(),
      prisma.service.findMany(),
      prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" }, include: { author: true } }),
      prisma.location.findMany(),
      prisma.internationalMarket.findMany(),
      prisma.aiInteractionLog.findMany(),
      prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
      runInternalSeoAudit(),
    ]);

  const openPipeline = leads
    .filter((l) => !["lost", "converted"].includes(l.stageSlug))
    .reduce((acc, l) => acc + l.estimatedValueInr, 0);

  const converted = leads.filter((l) =>
    ["converted", "client-onboarding"].includes(l.stageSlug)
  ).length;
  const convRate = leads.length ? ((converted / leads.length) * 100).toFixed(1) : "0.0";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
            ConnectKar Command Center
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Business Overview</h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/blog/new"
            className="bg-[#111214] px-4 py-2 text-xs font-semibold text-white hover:bg-[#D94326]"
          >
            + New Article
          </Link>
          <Link
            href="/admin/crm"
            className="border border-[#E5E3DC] bg-white px-4 py-2 text-xs font-semibold text-[#111214] hover:border-[#111214]"
          >
            Open CRM Pipeline
          </Link>
          <Link
            href="/admin/seo"
            className="border border-[#E5E3DC] bg-white px-4 py-2 text-xs font-semibold text-[#111214] hover:border-[#111214]"
          >
            Run SEO Audit
          </Link>
        </div>
      </div>

      {/* Live KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="border border-[#E5E3DC] bg-white p-5 text-[#111214]">
          <div className="flex items-center justify-between text-xs text-[#767B84]">
            <span>Total Leads (CRM)</span>
            <Users className="h-4 w-4 text-[#D94326]" />
          </div>
          <p className="mt-2 text-3xl font-semibold">{leads.length}</p>
          <p className="mt-1 text-[11px] text-[#52565E]">Conversion rate: {convRate}%</p>
        </div>

        <div className="border border-[#E5E3DC] bg-white p-5 text-[#111214]">
          <div className="flex items-center justify-between text-xs text-[#767B84]">
            <span>Open Pipeline</span>
            <ArrowUpRight className="h-4 w-4 text-[#0F4C45]" />
          </div>
          <p className="mt-2 text-2xl font-semibold">{formatInr(openPipeline)}</p>
          <p className="mt-1 text-[11px] text-[#52565E]">{clients.length} client account(s)</p>
        </div>

        <div className="border border-[#E5E3DC] bg-white p-5 text-[#111214]">
          <div className="flex items-center justify-between text-xs text-[#767B84]">
            <span>Published Articles</span>
            <FileText className="h-4 w-4 text-[#111214]" />
          </div>
          <p className="mt-2 text-3xl font-semibold">
            {posts.filter((p) => p.status === "PUBLISHED").length}
          </p>
          <p className="mt-1 text-[11px] text-[#52565E]">
            {posts.filter((p) => p.status !== "PUBLISHED").length} drafts/review
          </p>
        </div>

        <div className="border border-[#E5E3DC] bg-white p-5 text-[#111214]">
          <div className="flex items-center justify-between text-xs text-[#767B84]">
            <span>Active Capabilities</span>
            <Layers className="h-4 w-4 text-[#111214]" />
          </div>
          <p className="mt-2 text-3xl font-semibold">
            {services.filter((s) => s.published).length}
          </p>
          <p className="mt-1 text-[11px] text-[#52565E]">
            {locations.length} cities • {intlMarkets.length} countries
          </p>
        </div>

        <div className="border border-[#E5E3DC] bg-white p-5 text-[#111214]">
          <div className="flex items-center justify-between text-xs text-[#767B84]">
            <span>SEO Health Score</span>
            <SearchCheck className="h-4 w-4 text-[#0F4C45]" />
          </div>
          <p className="mt-2 text-3xl font-semibold">{seoAudit.score}/100</p>
          <p className="mt-1 text-[11px] text-[#52565E]">
            {seoAudit.counts.errors} critical • {aiLogs.length} AI logs
          </p>
        </div>
      </div>

      {/* Tables Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="border border-[#E5E3DC] bg-white p-6 text-[#111214] lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#E5E3DC] pb-3">
            <h2 className="text-sm font-semibold">Recent Enquiries &amp; Leads</h2>
            <Link href="/admin/crm" className="text-xs font-medium text-[#D94326] hover:underline">
              Manage CRM →
            </Link>
          </div>
          <div className="mt-3 divide-y divide-[#F3F1EB]">
            {leads.slice(0, 6).map((l) => (
              <div key={l.id} className="flex items-center justify-between py-3 text-xs">
                <div>
                  <p className="font-semibold text-[#111214]">
                    {l.fullName}{" "}
                    <span className="font-normal text-[#767B84]">
                      {l.companyName ? `• ${l.companyName}` : ""}
                    </span>
                  </p>
                  <p className="mt-0.5 text-[#767B84]">
                    {l.leadCode} • {l.city || l.country} • {l.leadSource}
                  </p>
                </div>
                <span className="border border-[#E5E3DC] bg-[#FAF9F6] px-2.5 py-1 font-mono text-[10px] uppercase">
                  {l.stageSlug}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-[#E5E3DC] bg-white p-6 text-[#111214] lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#E5E3DC] pb-3">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold">
              <Sparkles className="h-4 w-4 text-[#D94326]" />
              Recent Staff Activity &amp; Audit Log
            </h2>
            <Link href="/admin/settings" className="text-xs text-[#767B84] hover:text-[#111214]">
              All Logs
            </Link>
          </div>
          <div className="mt-3 divide-y divide-[#F3F1EB]">
            {recentActivity.length === 0 ? (
              <p className="py-4 text-xs text-[#767B84]">No staff audit activity recorded yet.</p>
            ) : (
              recentActivity.map((a) => (
                <div key={a.id} className="py-2.5 text-xs">
                  <p className="font-medium text-[#111214]">{a.summary}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-[#767B84]">
                    {a.userEmail} • {a.action} • {new Date(a.createdAt).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
