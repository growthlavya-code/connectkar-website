"use client";

import React, { useEffect, useState } from "react";
import { Save, Plus } from "lucide-react";

interface SiteSettingsState {
  brandName: string;
  tagline: string;
  positioning: string;
  logoUrl: string;
  logoIsPlaceholder: boolean;
  contactEmail: string;
  contactPhone: string;
  whatsappNumber: string;
  registeredCity: string;
  serviceDeliverySummary: string;
  heroHeadline: string;
  heroSubheadline: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  conversionHeadline: string;
  ga4Id: string;
  gtmId: string;
  clarityId: string;
  googleAdsId: string;
  metaPixelId: string;
  linkedinPartnerId: string;
  gscVerification: string;
  bingVerification: string;
  indexNowKey: string;
}

interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: string;
  active: boolean;
}

interface BudgetRuleRow {
  id: string;
  serviceName: string;
  minMonthlyInr: number;
  maxMonthlyInr: number;
  minMonthlyUsd: number;
  maxMonthlyUsd: number;
  active: boolean;
}

interface MediaRow {
  id: string;
  filename: string;
  url: string;
  altText: string;
  caption: string;
}

interface AiLogRow {
  id: string;
  feature: string;
  promptSummary: string;
  estimatedTokens: number;
  createdAt: string;
}

export default function AdminSettingsPage() {
  const [tab, setTab] = useState<"brand" | "analytics" | "budget" | "media" | "users" | "ai">("brand");
  const [settings, setSettings] = useState<SiteSettingsState | null>(null);
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [roles, setRoles] = useState<string[]>([]);
  const [budgetRules, setBudgetRules] = useState<BudgetRuleRow[]>([]);
  const [media, setMedia] = useState<MediaRow[]>([]);
  const [aiLogs, setAiLogs] = useState<AiLogRow[]>([]);
  const [msg, setMsg] = useState("");

  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState("CONTENT_WRITER");

  async function load() {
    const res = await fetch("/api/admin/settings");
    if (res.ok) {
      const d = await res.json();
      setSettings(d.settings);
      setUsers(d.users || []);
      setRoles(d.roles || []);
      setBudgetRules(d.budgetRules || []);
      setMedia(d.media || []);
      setAiLogs(d.aiLogs || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "site_settings", settings }),
    });
    if (res.ok) setMsg("Website settings saved & homepage revalidated.");
  }

  async function saveBudgetRule(r: BudgetRuleRow) {
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "budget_rule", ...r }),
    });
    if (res.ok) setMsg(`Updated indicative range for ${r.serviceName}`);
  }

  async function saveMediaAlt(m: MediaRow) {
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "media_alt", id: m.id, altText: m.altText, caption: m.caption }),
    });
    if (res.ok) setMsg(`Updated ALT text for ${m.filename}`);
  }

  async function addStaffUser(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "create_user",
        name: newUserName,
        email: newUserEmail,
        role: newUserRole,
      }),
    });
    if (res.ok) {
      setNewUserName("");
      setNewUserEmail("");
      setMsg("Staff user created (default dev password: ConnectKar@2026).");
      load();
    } else {
      const d = await res.json();
      setMsg(d.error || "Could not create user.");
    }
  }

  if (!settings) return <p className="text-xs text-[#767B84]">Loading configuration...</p>;

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
          Website Settings, Media, AI Governance &amp; RBAC
        </p>
        <h1 className="mt-1 text-2xl font-semibold">Platform Configuration</h1>
      </div>

      {msg && (
        <div className="border border-[#0F4C45]/30 bg-white px-4 py-2.5 text-xs font-medium text-[#0F4C45]">
          {msg}
        </div>
      )}

      <div className="flex flex-wrap gap-1 border-b border-[#E5E3DC]">
        {[
          { id: "brand", label: "Brand & Homepage Copy" },
          { id: "analytics", label: "Analytics & Verification" },
          { id: "budget", label: "Budget Estimator Rules" },
          { id: "media", label: "Media & ALT Manager" },
          { id: "users", label: "Users & 9 RBAC Roles" },
          { id: "ai", label: "AI Usage & Logs" },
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

      {tab === "brand" && (
        <form onSubmit={saveSettings} className="space-y-4 border border-[#E5E3DC] bg-white p-6 text-xs text-[#111214]">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold">Brand Name</label>
              <input
                type="text"
                value={settings.brandName}
                onChange={(e) => setSettings({ ...settings, brandName: e.target.value })}
                className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Approved Logo URL (blank = geometric SVG)</label>
              <input
                type="text"
                value={settings.logoUrl}
                onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
                placeholder="/images/official-logo.svg"
                className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Contact Email</label>
              <input
                type="email"
                value={settings.contactEmail}
                onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Contact Phone (Verified)</label>
              <input
                type="text"
                value={settings.contactPhone}
                onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
                className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">WhatsApp Number (with country code)</label>
              <input
                type="text"
                value={settings.whatsappNumber}
                onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Hero Headline</label>
              <input
                type="text"
                value={settings.heroHeadline}
                onChange={(e) => setSettings({ ...settings, heroHeadline: e.target.value })}
                className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block font-semibold">Primary Positioning Statement</label>
            <input
              type="text"
              value={settings.positioning}
              onChange={(e) => setSettings({ ...settings, positioning: e.target.value })}
              className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold">Delivery &amp; Location Summary</label>
            <textarea
              rows={2}
              value={settings.serviceDeliverySummary}
              onChange={(e) => setSettings({ ...settings, serviceDeliverySummary: e.target.value })}
              className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 bg-[#111214] px-5 py-2.5 font-semibold text-white hover:bg-[#D94326]"
          >
            <Save className="h-3.5 w-3.5" /> Save Brand &amp; Homepage Settings
          </button>
        </form>
      )}

      {tab === "analytics" && (
        <form onSubmit={saveSettings} className="space-y-4 border border-[#E5E3DC] bg-white p-6 text-xs text-[#111214]">
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["ga4Id", "Google Analytics 4 (G-XXXXXXXX)"],
              ["gtmId", "Google Tag Manager (GTM-XXXXXX)"],
              ["clarityId", "Microsoft Clarity Project ID"],
              ["gscVerification", "Google Search Console Verification Token"],
              ["bingVerification", "Bing Webmaster Verification Token"],
              ["indexNowKey", "IndexNow API Key"],
              ["googleAdsId", "Google Ads Conversion ID"],
              ["metaPixelId", "Meta Pixel ID (Optional)"],
              ["linkedinPartnerId", "LinkedIn Insight Partner ID (Optional)"],
            ].map(([key, label]) => (
              <div key={key}>
                <label className="mb-1 block font-semibold">{label}</label>
                <input
                  type="text"
                  value={String(settings[key as keyof SiteSettingsState] || "")}
                  onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
                  className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 font-mono"
                />
              </div>
            ))}
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 bg-[#111214] px-5 py-2.5 font-semibold text-white hover:bg-[#D94326]"
          >
            <Save className="h-3.5 w-3.5" /> Save Analytics &amp; Verification IDs
          </button>
        </form>
      )}

      {tab === "budget" && (
        <div className="space-y-3">
          {budgetRules.map((r, idx) => (
            <div
              key={r.id}
              className="grid gap-3 border border-[#E5E3DC] bg-white p-4 text-xs text-[#111214] sm:grid-cols-6 sm:items-center"
            >
              <span className="font-semibold sm:col-span-2">{r.serviceName}</span>
              <input
                type="number"
                value={r.minMonthlyInr}
                onChange={(e) => {
                  const copy = [...budgetRules];
                  copy[idx].minMonthlyInr = Number(e.target.value);
                  setBudgetRules(copy);
                }}
                className="border border-[#E5E3DC] bg-[#FAF9F6] px-2 py-1.5 font-mono"
                title="Min INR"
              />
              <input
                type="number"
                value={r.maxMonthlyInr}
                onChange={(e) => {
                  const copy = [...budgetRules];
                  copy[idx].maxMonthlyInr = Number(e.target.value);
                  setBudgetRules(copy);
                }}
                className="border border-[#E5E3DC] bg-[#FAF9F6] px-2 py-1.5 font-mono"
                title="Max INR"
              />
              <input
                type="number"
                value={r.minMonthlyUsd}
                onChange={(e) => {
                  const copy = [...budgetRules];
                  copy[idx].minMonthlyUsd = Number(e.target.value);
                  setBudgetRules(copy);
                }}
                className="border border-[#E5E3DC] bg-[#FAF9F6] px-2 py-1.5 font-mono"
                title="Min USD"
              />
              <button
                type="button"
                onClick={() => saveBudgetRule(r)}
                className="bg-[#111214] px-3 py-1.5 font-semibold text-white hover:bg-[#D94326]"
              >
                Save Range
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === "media" && (
        <div className="space-y-3">
          {media.map((m, idx) => (
            <div
              key={m.id}
              className="grid gap-3 border border-[#E5E3DC] bg-white p-4 text-xs text-[#111214] md:grid-cols-12 md:items-center"
            >
              <div className="md:col-span-3">
                <p className="font-semibold">{m.filename}</p>
                <p className="font-mono text-[10px] text-[#767B84]">{m.url}</p>
              </div>
              <input
                type="text"
                value={m.altText}
                onChange={(e) => {
                  const copy = [...media];
                  copy[idx].altText = e.target.value;
                  setMedia(copy);
                }}
                placeholder="Descriptive ALT text"
                className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 md:col-span-7"
              />
              <button
                type="button"
                onClick={() => saveMediaAlt(m)}
                className="bg-[#111214] px-3 py-2 font-semibold text-white md:col-span-2"
              >
                Save ALT
              </button>
            </div>
          ))}
        </div>
      )}

      {tab === "users" && (
        <div className="space-y-5">
          <form
            onSubmit={addStaffUser}
            className="grid gap-3 border border-[#E5E3DC] bg-white p-5 text-xs text-[#111214] sm:grid-cols-4"
          >
            <input
              required
              type="text"
              placeholder="Staff Full Name"
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2"
            />
            <input
              required
              type="email"
              placeholder="Staff Work Email"
              value={newUserEmail}
              onChange={(e) => setNewUserEmail(e.target.value)}
              className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2"
            />
            <select
              value={newUserRole}
              onChange={(e) => setNewUserRole(e.target.value)}
              className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2"
            >
              {roles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 bg-[#111214] px-4 py-2 font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add Staff User
            </button>
          </form>

          <div className="border border-[#E5E3DC] bg-white text-xs text-[#111214]">
            {users.map((u) => (
              <div key={u.id} className="flex items-center justify-between border-b border-[#F3F1EB] p-4">
                <div>
                  <p className="font-semibold">{u.name}</p>
                  <p className="text-[#767B84]">{u.email}</p>
                </div>
                <span className="border border-[#E5E3DC] bg-[#FAF9F6] px-2.5 py-1 font-mono text-[10px]">
                  {u.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "ai" && (
        <div className="border border-[#E5E3DC] bg-white p-6 text-xs text-[#111214]">
          <h2 className="text-base font-semibold">AI Interaction Logs (Privacy-Hashed Sessions)</h2>
          <div className="mt-4 divide-y divide-[#F3F1EB]">
            {aiLogs.length === 0 ? (
              <p className="py-4 text-[#767B84]">No AI interactions recorded yet.</p>
            ) : (
              aiLogs.map((l) => (
                <div key={l.id} className="flex items-center justify-between py-3">
                  <div>
                    <span className="font-mono text-[10px] uppercase text-[#D94326]">{l.feature}</span>
                    <p className="mt-0.5 font-medium">{l.promptSummary}</p>
                  </div>
                  <span className="font-mono text-[11px] text-[#767B84]">
                    ~{l.estimatedTokens} tok
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
