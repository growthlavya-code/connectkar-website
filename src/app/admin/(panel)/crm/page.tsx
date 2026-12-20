"use client";

import React, { useEffect, useState } from "react";
import { Download, Plus, Kanban, Table2, Users, BarChart3, Zap, X } from "lucide-react";
import { formatInr, safeJsonParse } from "@/lib/utils";

interface LeadActivity {
  id: string;
  type: string;
  content: string;
  actorEmail: string;
  createdAt: string;
}

interface Lead {
  id: string;
  leadCode: string;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  countryCode: string;
  country: string;
  city: string;
  industry: string;
  requiredServicesJson: string;
  estimatedBudget: string;
  estimatedValueInr: number;
  projectRequirements: string;
  leadSource: string;
  utmSource: string;
  stageSlug: string;
  assignedTo: string;
  notes: string;
  duplicateOfId: string | null;
  createdAt: string;
  activities: LeadActivity[];
}

interface Stage {
  id: string;
  slug: string;
  name: string;
  color: string;
}

interface Client {
  id: string;
  companyName: string;
  primaryContactName: string;
  email: string;
  country: string;
  city: string;
  status: string;
  paymentStatus: string;
  totalContractValueInr: number;
  accountManager: string;
}

interface AutomationRule {
  id: string;
  name: string;
  trigger: string;
  channel: string;
  templateBody: string;
  enabled: boolean;
  requiresConsent: boolean;
}

interface Reports {
  totalLeads: number;
  qualifiedLeads: number;
  convertedLeads: number;
  lostLeads: number;
  conversionRate: number;
  pipelineValueInr: number;
  bySource: Record<string, number>;
  byCountry: Record<string, number>;
  byCity: Record<string, number>;
}

export default function AdminCrmPage() {
  const [tab, setTab] = useState<"kanban" | "table" | "clients" | "automation" | "reports">("kanban");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stages, setStages] = useState<Stage[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [rules, setRules] = useState<AutomationRule[]>([]);
  const [reports, setReports] = useState<Reports | null>(null);
  const [search, setSearch] = useState("");
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [newNote, setNewNote] = useState("");
  const [newStageName, setNewStageName] = useState("");
  const [newClientName, setNewClientName] = useState("");
  const [newClientContact, setNewClientContact] = useState("");
  const [newClientEmail, setNewClientEmail] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadAll() {
    setLoading(true);
    const [leadsRes, crmRes] = await Promise.all([
      fetch(`/api/leads${search ? `?q=${encodeURIComponent(search)}` : ""}`),
      fetch("/api/admin/crm"),
    ]);
    if (leadsRes.ok) {
      const d = await leadsRes.json();
      setLeads(d.leads || []);
    }
    if (crmRes.ok) {
      const c = await crmRes.json();
      setStages(c.stages || []);
      setClients(c.clients || []);
      setRules(c.rules || []);
      setReports(c.reports || null);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function moveLeadStage(leadId: string, stageSlug: string) {
    await fetch("/api/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: leadId, stageSlug }),
    });
    await loadAll();
    if (selectedLead?.id === leadId) {
      setSelectedLead((prev) => (prev ? { ...prev, stageSlug } : null));
    }
  }

  async function addLeadNote() {
    if (!selectedLead || !newNote.trim()) return;
    await fetch("/api/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: selectedLead.id, activityNote: newNote }),
    });
    setNewNote("");
    await loadAll();
  }

  async function mergeDuplicate(lead: Lead) {
    if (!lead.duplicateOfId) return;
    await fetch("/api/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: lead.id, mergeIntoId: lead.duplicateOfId }),
    });
    setSelectedLead(null);
    await loadAll();
  }

  async function addCustomStage(e: React.FormEvent) {
    e.preventDefault();
    if (!newStageName.trim()) return;
    await fetch("/api/admin/crm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "stage", name: newStageName }),
    });
    setNewStageName("");
    await loadAll();
  }

  async function addClient(e: React.FormEvent) {
    e.preventDefault();
    if (!newClientName.trim() || !newClientEmail.trim()) return;
    await fetch("/api/admin/crm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "client",
        companyName: newClientName,
        primaryContactName: newClientContact || newClientName,
        email: newClientEmail,
      }),
    });
    setNewClientName("");
    setNewClientContact("");
    setNewClientEmail("");
    await loadAll();
  }

  async function toggleAutomation(rule: AutomationRule) {
    await fetch("/api/admin/crm", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "automation", id: rule.id, enabled: !rule.enabled }),
    });
    await loadAll();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
            Standalone Agency CRM
          </p>
          <h1 className="mt-1 text-2xl font-semibold">Leads, Sales Pipeline, Clients &amp; Reports</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadAll()}
            placeholder="Search name, company, city..."
            className="w-64 border border-[#E5E3DC] bg-white px-3 py-2 text-xs text-[#111214]"
          />
          <button
            type="button"
            onClick={loadAll}
            className="border border-[#E5E3DC] bg-white px-3 py-2 text-xs font-medium text-[#111214]"
          >
            Filter
          </button>
          <a
            href="/api/leads?format=csv"
            className="inline-flex items-center gap-1.5 bg-[#111214] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#D94326]"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </a>
        </div>
      </div>

      {/* Module Sub-Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-[#E5E3DC]">
        {[
          { id: "kanban", label: "Kanban Pipeline", icon: Kanban },
          { id: "table", label: "Lead Table", icon: Table2 },
          { id: "clients", label: `Clients (${clients.length})`, icon: Users },
          { id: "automation", label: "CRM Automation", icon: Zap },
          { id: "reports", label: "CRM Reports", icon: BarChart3 },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-xs font-semibold transition-colors ${
                tab === t.id
                  ? "border-[#D94326] text-[#D94326]"
                  : "border-transparent text-[#52565E] hover:text-[#111214]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <p className="py-12 text-xs text-[#767B84]">Loading CRM records from database...</p>
      ) : null}

      {/* KANBAN VIEW */}
      {!loading && tab === "kanban" && (
        <div className="space-y-4">
          <div className="flex gap-4 overflow-x-auto pb-4">
            {stages.map((stage) => {
              const stageLeads = leads.filter((l) => l.stageSlug === stage.slug);
              return (
                <div
                  key={stage.id}
                  className="w-72 shrink-0 border border-[#E5E3DC] bg-white p-3 text-[#111214]"
                >
                  <div className="flex items-center justify-between border-b border-[#E5E3DC] pb-2.5">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: stage.color }}
                      />
                      <span className="text-xs font-semibold">{stage.name}</span>
                    </div>
                    <span className="font-mono text-[11px] text-[#767B84]">{stageLeads.length}</span>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    {stageLeads.map((lead) => (
                      <div
                        key={lead.id}
                        className="border border-[#E5E3DC] bg-[#FAF9F6] p-3 text-xs hover:border-[#111214]"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedLead(lead)}
                          className="w-full text-left"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[10px] text-[#767B84]">
                              {lead.leadCode}
                            </span>
                            {lead.duplicateOfId && (
                              <span className="bg-amber-100 px-1.5 py-0.5 text-[9px] font-semibold text-amber-800">
                                DUP
                              </span>
                            )}
                          </div>
                          <p className="mt-1 font-semibold text-[#111214]">{lead.fullName}</p>
                          <p className="text-[11px] text-[#52565E]">{lead.companyName || lead.email}</p>
                          <p className="mt-1 text-[10px] text-[#767B84]">
                            {lead.city ? `${lead.city}, ` : ""}
                            {lead.country} • {lead.estimatedBudget || formatInr(lead.estimatedValueInr)}
                          </p>
                        </button>
                        <select
                          aria-label={`Move ${lead.fullName} stage`}
                          value={lead.stageSlug}
                          onChange={(e) => moveLeadStage(lead.id, e.target.value)}
                          className="mt-2.5 w-full border border-[#E5E3DC] bg-white px-2 py-1 text-[11px]"
                        >
                          {stages.map((s) => (
                            <option key={s.slug} value={s.slug}>
                              Move → {s.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <form onSubmit={addCustomStage} className="flex items-center gap-2">
            <input
              type="text"
              value={newStageName}
              onChange={(e) => setNewStageName(e.target.value)}
              placeholder="Add custom pipeline stage..."
              className="border border-[#E5E3DC] bg-white px-3 py-2 text-xs text-[#111214]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 bg-[#111214] px-3.5 py-2 text-xs font-medium text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add Stage
            </button>
          </form>
        </div>
      )}

      {/* TABLE VIEW */}
      {!loading && tab === "table" && (
        <div className="overflow-x-auto border border-[#E5E3DC] bg-white text-[#111214]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5E3DC] bg-[#FAF9F6] font-mono text-[11px] uppercase text-[#52565E]">
              <tr>
                <th className="p-3">Lead ID</th>
                <th className="p-3">Contact &amp; Company</th>
                <th className="p-3">Market</th>
                <th className="p-3">Source / UTM</th>
                <th className="p-3">Est. Value</th>
                <th className="p-3">Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F1EB]">
              {leads.map((l) => (
                <tr key={l.id} className="hover:bg-[#FAF9F6]">
                  <td className="p-3 font-mono">{l.leadCode}</td>
                  <td className="p-3">
                    <button
                      type="button"
                      onClick={() => setSelectedLead(l)}
                      className="text-left font-semibold hover:text-[#D94326]"
                    >
                      {l.fullName}
                    </button>
                    <p className="text-[11px] text-[#767B84]">
                      {l.companyName} • {l.email}
                    </p>
                  </td>
                  <td className="p-3">
                    {l.city ? `${l.city}, ` : ""}
                    {l.country}
                  </td>
                  <td className="p-3">
                    {l.leadSource}
                    {l.utmSource ? ` (${l.utmSource})` : ""}
                  </td>
                  <td className="p-3 font-mono">{formatInr(l.estimatedValueInr)}</td>
                  <td className="p-3">
                    <select
                      value={l.stageSlug}
                      onChange={(e) => moveLeadStage(l.id, e.target.value)}
                      className="border border-[#E5E3DC] bg-white px-2 py-1 text-xs"
                    >
                      {stages.map((s) => (
                        <option key={s.slug} value={s.slug}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* CLIENTS VIEW */}
      {!loading && tab === "clients" && (
        <div className="space-y-6">
          <form onSubmit={addClient} className="grid gap-3 border border-[#E5E3DC] bg-white p-5 text-[#111214] sm:grid-cols-4">
            <input
              required
              type="text"
              placeholder="Client Company Name *"
              value={newClientName}
              onChange={(e) => setNewClientName(e.target.value)}
              className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="Primary Contact Name"
              value={newClientContact}
              onChange={(e) => setNewClientContact(e.target.value)}
              className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs"
            />
            <input
              required
              type="email"
              placeholder="Primary Email *"
              value={newClientEmail}
              onChange={(e) => setNewClientEmail(e.target.value)}
              className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs"
            />
            <button type="submit" className="bg-[#111214] px-4 py-2 text-xs font-semibold text-white hover:bg-[#D94326]">
              + Add Client Profile
            </button>
          </form>

          <div className="grid gap-4 md:grid-cols-2">
            {clients.map((c) => (
              <div key={c.id} className="border border-[#E5E3DC] bg-white p-6 text-[#111214]">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-base font-semibold">{c.companyName}</h3>
                    <p className="text-xs text-[#52565E]">
                      {c.primaryContactName} • {c.email}
                    </p>
                  </div>
                  <span className="border border-[#E5E3DC] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[10px]">
                    {c.status}
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap gap-4 border-t border-[#F3F1EB] pt-3 text-xs text-[#52565E]">
                  <span>Value: {formatInr(c.totalContractValueInr)}</span>
                  <span>Payment: {c.paymentStatus}</span>
                  <span>Owner: {c.accountManager}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AUTOMATION RULES */}
      {!loading && tab === "automation" && (
        <div className="space-y-3">
          {rules.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-4 border border-[#E5E3DC] bg-white p-5 text-[#111214]"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">{r.name}</span>
                  <span className="border border-[#E5E3DC] bg-[#FAF9F6] px-2 py-0.5 font-mono text-[10px]">
                    {r.channel}
                  </span>
                  {r.requiresConsent && (
                    <span className="bg-emerald-50 px-2 py-0.5 font-mono text-[10px] text-[#0F4C45]">
                      Consent Required
                    </span>
                  )}
                </div>
                <p className="mt-1 font-mono text-[11px] text-[#767B84]">Trigger: {r.trigger}</p>
                <p className="mt-1 text-xs text-[#52565E]">{r.templateBody}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleAutomation(r)}
                className={`px-4 py-1.5 text-xs font-semibold ${
                  r.enabled ? "bg-[#0F4C45] text-white" : "border border-[#E5E3DC] text-[#52565E]"
                }`}
              >
                {r.enabled ? "Enabled" : "Disabled"}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* REAL CALCULATED REPORTS */}
      {!loading && tab === "reports" && reports && (
        <div className="space-y-6 text-[#111214]">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border border-[#E5E3DC] bg-white p-5">
              <p className="text-xs text-[#767B84]">Total Captured Leads</p>
              <p className="mt-1 text-3xl font-semibold">{reports.totalLeads}</p>
            </div>
            <div className="border border-[#E5E3DC] bg-white p-5">
              <p className="text-xs text-[#767B84]">Qualified / Active</p>
              <p className="mt-1 text-3xl font-semibold">{reports.qualifiedLeads}</p>
            </div>
            <div className="border border-[#E5E3DC] bg-white p-5">
              <p className="text-xs text-[#767B84]">Conversion Rate</p>
              <p className="mt-1 text-3xl font-semibold">{reports.conversionRate}%</p>
            </div>
            <div className="border border-[#E5E3DC] bg-white p-5">
              <p className="text-xs text-[#767B84]">Active Pipeline Value</p>
              <p className="mt-1 text-2xl font-semibold">{formatInr(reports.pipelineValueInr)}</p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              { title: "Leads by Source", map: reports.bySource },
              { title: "Leads by Country", map: reports.byCountry },
              { title: "Leads by City", map: reports.byCity },
            ].map((block) => (
              <div key={block.title} className="border border-[#E5E3DC] bg-white p-5">
                <h3 className="text-sm font-semibold">{block.title}</h3>
                <div className="mt-3 space-y-2 text-xs">
                  {Object.entries(block.map).map(([k, v]) => (
                    <div key={k} className="flex justify-between border-b border-[#F3F1EB] pb-1.5">
                      <span>{k}</span>
                      <span className="font-mono font-semibold">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* LEAD DETAIL DRAWER */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="flex h-full w-full max-w-lg flex-col overflow-y-auto bg-white p-6 text-[#111214] shadow-2xl">
            <div className="flex items-start justify-between border-b border-[#E5E3DC] pb-4">
              <div>
                <p className="font-mono text-xs text-[#D94326]">{selectedLead.leadCode}</p>
                <h2 className="text-xl font-semibold">{selectedLead.fullName}</h2>
                <p className="text-xs text-[#52565E]">
                  {selectedLead.companyName} • {selectedLead.email}
                </p>
              </div>
              <button type="button" onClick={() => setSelectedLead(null)} className="p-1">
                <X className="h-5 w-5" />
              </button>
            </div>

            {selectedLead.duplicateOfId && (
              <div className="mt-4 flex items-center justify-between border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                <span>Duplicate email match detected.</span>
                <button
                  type="button"
                  onClick={() => mergeDuplicate(selectedLead)}
                  className="bg-amber-800 px-2.5 py-1 font-semibold text-white"
                >
                  Merge Into Original
                </button>
              </div>
            )}

            <div className="mt-5 space-y-3 text-xs">
              <p>
                <strong>Phone:</strong> {selectedLead.countryCode} {selectedLead.phone || "—"}
              </p>
              <p>
                <strong>Market:</strong> {selectedLead.city || "—"}, {selectedLead.country}
              </p>
              <p>
                <strong>Services:</strong>{" "}
                {safeJsonParse<string[]>(selectedLead.requiredServicesJson, []).join(", ") || "—"}
              </p>
              <p>
                <strong>Budget:</strong> {selectedLead.estimatedBudget || "—"}
              </p>
              <p className="whitespace-pre-line border border-[#E5E3DC] bg-[#FAF9F6] p-3">
                {selectedLead.projectRequirements || "No project notes provided."}
              </p>
            </div>

            <div className="mt-6 border-t border-[#E5E3DC] pt-4">
              <p className="text-xs font-semibold">Add Activity Note</p>
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Log call summary or follow-up note..."
                  className="flex-1 border border-[#E5E3DC] px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={addLeadNote}
                  className="bg-[#111214] px-3.5 py-2 text-xs font-semibold text-white"
                >
                  Log
                </button>
              </div>

              <div className="mt-4 space-y-2.5">
                {selectedLead.activities.map((a) => (
                  <div key={a.id} className="border-l-2 border-[#D94326] bg-[#FAF9F6] p-3 text-xs">
                    <p>{a.content}</p>
                    <p className="mt-1 font-mono text-[10px] text-[#767B84]">
                      {a.actorEmail} • {new Date(a.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
