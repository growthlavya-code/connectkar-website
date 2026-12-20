"use client";

import React, { useEffect, useState } from "react";
import { RefreshCw, ExternalLink, Copy, Trash2, Plus, AlertTriangle, CheckCircle2, Info } from "lucide-react";

interface AuditIssue {
  severity: "ERROR" | "IMPROVEMENT" | "EXTERNAL_CHECK";
  category: string;
  path: string;
  message: string;
}

interface EditablePage {
  type: string;
  id: string;
  path: string;
  label: string;
  seoTitle: string;
  metaDescription: string;
  noindex: boolean;
}

interface RedirectRow {
  id: string;
  fromPath: string;
  toPath: string;
  statusCode: number;
  note: string;
}

interface ClusterRow {
  id: string;
  name: string;
  market: string;
  intent: string;
  targetUrl: string;
  primaryKeyword: string;
  validationStatus: string;
}

export default function AdminSeoPage() {
  const [tab, setTab] = useState<"audit" | "sitemaps" | "bulk" | "redirects" | "clusters" | "crawlers">("audit");
  const [score, setScore] = useState(0);
  const [issues, setIssues] = useState<AuditIssue[]>([]);
  const [sitemaps, setSitemaps] = useState<Array<{ name: string; path: string; count: number }>>([]);
  const [pages, setPages] = useState<EditablePage[]>([]);
  const [redirects, setRedirects] = useState<RedirectRow[]>([]);
  const [clusters, setClusters] = useState<ClusterRow[]>([]);
  const [crawlerPolicy, setCrawlerPolicy] = useState({
    allowAiSearchCrawlers: true,
    allowAiTrainingCrawlers: false,
    enableLlmsTxt: true,
  });

  const [xmlPreview, setXmlPreview] = useState("");
  const [fromPath, setFromPath] = useState("");
  const [toPath, setToPath] = useState("");
  const [statusCode, setStatusCode] = useState(301);
  const [message, setMessage] = useState("");

  async function load() {
    const [seoRes, redRes] = await Promise.all([
      fetch("/api/admin/seo"),
      fetch("/api/admin/redirects"),
    ]);
    if (seoRes.ok) {
      const d = await seoRes.json();
      setScore(d.audit?.score || 0);
      setIssues(d.audit?.issues || []);
      setSitemaps(d.sitemaps || []);
      setPages(d.editablePages || []);
      setClusters(d.clusters || []);
      if (d.crawlerPolicy) setCrawlerPolicy(d.crawlerPolicy);
    }
    if (redRes.ok) {
      const r = await redRes.json();
      setRedirects(r.redirects || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function previewSitemap(path: string) {
    const res = await fetch(path);
    const txt = await res.text();
    setXmlPreview(txt);
  }

  async function refreshSitemaps() {
    const res = await fetch("/api/admin/seo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "revalidate_sitemaps" }),
    });
    if (res.ok) setMessage("All XML sitemaps refreshed and revalidated.");
  }

  async function saveBulkRow(row: EditablePage) {
    const res = await fetch("/api/admin/seo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "bulk_update_meta",
        type: row.type,
        id: row.id,
        seoTitle: row.seoTitle,
        metaDescription: row.metaDescription,
        noindex: row.noindex,
      }),
    });
    if (res.ok) setMessage(`Saved SEO metadata for ${row.path}`);
  }

  async function addRedirect(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    const res = await fetch("/api/admin/redirects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fromPath, toPath, statusCode }),
    });
    const d = await res.json();
    if (!res.ok) {
      setMessage(d.error || "Failed to add redirect.");
    } else {
      setFromPath("");
      setToPath("");
      setMessage("Redirect rule saved.");
      load();
    }
  }

  async function deleteRedirect(id: string) {
    await fetch(`/api/admin/redirects?id=${id}`, { method: "DELETE" });
    load();
  }

  async function saveCrawlers() {
    const res = await fetch("/api/admin/seo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_crawler_policy", ...crawlerPolicy }),
    });
    if (res.ok) setMessage("AI crawler & robots.txt policy saved.");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
            Technical SEO, AEO &amp; GEO Command
          </p>
          <h1 className="mt-1 text-2xl font-semibold">
            SEO Health Audit, XML Sitemaps, Redirects &amp; AI Crawlers
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="border border-[#E5E3DC] bg-white px-3.5 py-2 font-mono text-xs font-semibold text-[#0F4C45]">
            Health Score: {score}/100
          </span>
          <a
            href="https://search.google.com/search-console"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 bg-[#111214] px-3.5 py-2 text-xs font-semibold text-white"
          >
            Google Search Console <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {message && (
        <div className="border border-[#0F4C45]/30 bg-white px-4 py-2.5 text-xs font-medium text-[#0F4C45]">
          {message}
        </div>
      )}

      <div className="flex flex-wrap gap-1 border-b border-[#E5E3DC]">
        {[
          { id: "audit", label: "SEO Health Audit" },
          { id: "sitemaps", label: "Automatic XML Sitemaps" },
          { id: "bulk", label: "Bulk SEO Editor" },
          { id: "redirects", label: `Redirects (${redirects.length})` },
          { id: "clusters", label: `Keyword Clusters (${clusters.length})` },
          { id: "crawlers", label: "AI Crawlers & llms.txt" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`border-b-2 px-4 py-2.5 text-xs font-semibold ${
              tab === t.id
                ? "border-[#D94326] text-[#D94326]"
                : "border-transparent text-[#52565E] hover:text-[#111214]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* HEALTH AUDIT */}
      {tab === "audit" && (
        <div className="space-y-3 border border-[#E5E3DC] bg-white p-6 text-[#111214]">
          <p className="text-xs text-[#52565E]">
            Clearly distinguishes internal site errors, recommended optimizations, and external
            Search Console checks (never labels sitemap URLs as &ldquo;indexed&rdquo; without
            Search Console data).
          </p>
          <div className="divide-y divide-[#F3F1EB]">
            {issues.map((iss, idx) => (
              <div key={idx} className="flex items-start gap-3 py-3 text-xs">
                {iss.severity === "ERROR" && (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D94326]" />
                )}
                {iss.severity === "IMPROVEMENT" && (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                )}
                {iss.severity === "EXTERNAL_CHECK" && (
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0F4C45]" />
                )}
                <div>
                  <span className="font-mono text-[10px] uppercase text-[#767B84]">
                    {iss.severity} • {iss.category} • {iss.path}
                  </span>
                  <p className="mt-0.5 text-[#111214]">{iss.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SITEMAP MANAGER */}
      {tab === "sitemaps" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E5E3DC] bg-white p-5 text-[#111214]">
            <div>
              <h2 className="text-sm font-semibold">Live Automatic XML Sitemap Engine</h2>
              <p className="text-xs text-[#52565E]">
                Automatically excludes admin, API, drafts, noindex, and redirected URLs.
              </p>
            </div>
            <button
              type="button"
              onClick={refreshSitemaps}
              className="inline-flex items-center gap-1.5 bg-[#111214] px-4 py-2 text-xs font-semibold text-white hover:bg-[#D94326]"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Revalidate Sitemaps
            </button>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {sitemaps.map((sm) => (
              <div
                key={sm.path}
                className="flex items-center justify-between border border-[#E5E3DC] bg-white p-4 text-xs text-[#111214]"
              >
                <div>
                  <p className="font-semibold">{sm.name}</p>
                  <p className="font-mono text-[11px] text-[#767B84]">
                    {sm.path} ({sm.count} entries)
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => previewSitemap(sm.path)}
                    className="whitespace-nowrap border border-[#E5E3DC] px-2.5 py-1 text-[11px] font-medium"
                  >
                    Preview XML
                  </button>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(`${window.location.origin}${sm.path}`)}
                    title="Copy URL"
                    className="p-1 text-[#52565E]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <a href={sm.path} download className="text-[#D94326] hover:underline">
                    Download
                  </a>
                </div>
              </div>
            ))}
          </div>

          {xmlPreview && (
            <pre className="max-h-80 overflow-auto border border-[#E5E3DC] bg-[#111214] p-4 font-mono text-[11px] text-emerald-300">
              {xmlPreview}
            </pre>
          )}
        </div>
      )}

      {/* BULK SEO EDITOR */}
      {tab === "bulk" && (
        <div className="space-y-3">
          {pages.map((row, idx) => (
            <div
              key={`${row.type}-${row.id}`}
              className="grid gap-3 border border-[#E5E3DC] bg-white p-4 text-xs text-[#111214] lg:grid-cols-12 lg:items-center"
            >
              <div className="lg:col-span-3">
                <p className="font-semibold">{row.label}</p>
                <p className="font-mono text-[10px] text-[#767B84]">{row.path}</p>
              </div>
              <input
                type="text"
                value={row.seoTitle}
                onChange={(e) => {
                  const copy = [...pages];
                  copy[idx].seoTitle = e.target.value;
                  setPages(copy);
                }}
                className="border border-[#E5E3DC] bg-[#FAF9F6] px-2.5 py-1.5 text-xs lg:col-span-3"
              />
              <input
                type="text"
                value={row.metaDescription}
                onChange={(e) => {
                  const copy = [...pages];
                  copy[idx].metaDescription = e.target.value;
                  setPages(copy);
                }}
                className="border border-[#E5E3DC] bg-[#FAF9F6] px-2.5 py-1.5 text-xs lg:col-span-4"
              />
              <div className="flex items-center justify-end gap-3 lg:col-span-2">
                <label className="flex items-center gap-1 text-[11px]">
                  <input
                    type="checkbox"
                    checked={row.noindex}
                    onChange={(e) => {
                      const copy = [...pages];
                      copy[idx].noindex = e.target.checked;
                      setPages(copy);
                    }}
                  />
                  noindex
                </label>
                <button
                  type="button"
                  onClick={() => saveBulkRow(row)}
                  className="bg-[#111214] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#D94326]"
                >
                  Save
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* REDIRECT MANAGER */}
      {tab === "redirects" && (
        <div className="space-y-5">
          <form
            onSubmit={addRedirect}
            className="grid gap-3 border border-[#E5E3DC] bg-white p-5 text-[#111214] sm:grid-cols-4"
          >
            <input
              required
              type="text"
              placeholder="/old-path"
              value={fromPath}
              onChange={(e) => setFromPath(e.target.value)}
              className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 font-mono text-xs"
            />
            <input
              required
              type="text"
              placeholder="/new-canonical-path"
              value={toPath}
              onChange={(e) => setToPath(e.target.value)}
              className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 font-mono text-xs"
            />
            <select
              value={statusCode}
              onChange={(e) => setStatusCode(Number(e.target.value))}
              className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs"
            >
              <option value={301}>301 Permanent</option>
              <option value={302}>302 Temporary</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 bg-[#111214] px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add Redirect
            </button>
          </form>

          <div className="border border-[#E5E3DC] bg-white text-xs text-[#111214]">
            {redirects.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between border-b border-[#F3F1EB] p-4"
              >
                <div>
                  <p className="font-mono font-semibold">
                    {r.fromPath} → {r.toPath}{" "}
                    <span className="bg-[#FAF9F6] px-1.5 py-0.5 text-[10px]">{r.statusCode}</span>
                  </p>
                  {r.note && <p className="mt-0.5 text-[#767B84]">{r.note}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => deleteRedirect(r.id)}
                  className="text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* KEYWORD CLUSTERS */}
      {tab === "clusters" && (
        <div className="space-y-3">
          {clusters.map((c) => (
            <div
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-3 border border-[#E5E3DC] bg-white p-5 text-xs text-[#111214]"
            >
              <div>
                <p className="font-semibold">
                  {c.name}{" "}
                  <span className="font-mono text-[10px] text-[#D94326]">({c.market})</span>
                </p>
                <p className="mt-1 text-[#52565E]">
                  Primary: <strong>{c.primaryKeyword}</strong> → Target:{" "}
                  <span className="font-mono">{c.targetUrl}</span>
                </p>
              </div>
              <span className="border border-amber-300 bg-amber-50 px-2.5 py-1 font-mono text-[10px] text-amber-900">
                {c.validationStatus}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* AI CRAWLER POLICIES */}
      {tab === "crawlers" && (
        <div className="space-y-4 border border-[#E5E3DC] bg-white p-6 text-xs text-[#111214]">
          <h2 className="text-base font-semibold">AI Search vs. AI Training Crawler Controls</h2>
          <p className="text-[#52565E]">
            Manage search discovery crawlers (OAI-SearchBot, PerplexityBot) independently from model
            training crawlers (GPTBot, ClaudeBot). Changes update <code>/robots.txt</code> and{" "}
            <code>/llms.txt</code> dynamically.
          </p>
          <label className="flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={crawlerPolicy.allowAiSearchCrawlers}
              onChange={(e) =>
                setCrawlerPolicy((p) => ({ ...p, allowAiSearchCrawlers: e.target.checked }))
              }
            />
            <span>Allow AI Search Discovery Crawlers (OAI-SearchBot, PerplexityBot)</span>
          </label>
          <label className="flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={crawlerPolicy.allowAiTrainingCrawlers}
              onChange={(e) =>
                setCrawlerPolicy((p) => ({ ...p, allowAiTrainingCrawlers: e.target.checked }))
              }
            />
            <span>Allow AI Model Training Crawlers (GPTBot, ClaudeBot)</span>
          </label>
          <label className="flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={crawlerPolicy.enableLlmsTxt}
              onChange={(e) =>
                setCrawlerPolicy((p) => ({ ...p, enableLlmsTxt: e.target.checked }))
              }
            />
            <span>Serve optional /llms.txt verified company summary</span>
          </label>
          <button
            type="button"
            onClick={saveCrawlers}
            className="bg-[#111214] px-5 py-2.5 font-semibold text-white hover:bg-[#D94326]"
          >
            Save Crawler Policy
          </button>
        </div>
      )}
    </div>
  );
}
