"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, ExternalLink } from "lucide-react";

interface Category {
  id: string;
  name: string;
  pillar: string;
}

interface ServiceRow {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  capabilityStatus: string;
  published: boolean;
  featured: boolean;
  summary: string;
  category: Category;
}

export default function AdminServicesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [capabilityStatus, setCapabilityStatus] = useState("CONFIRMED");
  const [summary, setSummary] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch("/api/admin/services");
    if (res.ok) {
      const data = await res.json();
      setCategories(data.categories || []);
      setServices(data.services || []);
      if (!categoryId && data.categories?.[0]?.id) {
        setCategoryId(data.categories[0].id);
      }
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createService(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !categoryId) return;
    setSaving(true);
    await fetch("/api/admin/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        shortTitle: title,
        categoryId,
        capabilityStatus,
        summary,
        heroIntro: summary,
        deliverables: ["Strategic discovery & roadmap", "Dedicated execution & reporting"],
        problems: ["Undefined acquisition roadmap"],
        process: ["Discovery", "Strategy", "Execution", "Measurement"],
      }),
    });
    setTitle("");
    setSummary("");
    setSaving(false);
    load();
  }

  async function updateService(id: string, patch: Record<string, unknown>) {
    await fetch("/api/admin/services", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
          Services &amp; AI Capabilities Manager
        </p>
        <h1 className="mt-1 text-2xl font-semibold">
          Publish Only Confirmed or Managed Pilot Capabilities
        </h1>
      </div>

      {/* Add Service Form */}
      <form
        onSubmit={createService}
        className="grid gap-3 border border-[#E5E3DC] bg-white p-5 text-[#111214] md:grid-cols-12"
      >
        <input
          required
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New Service Title (e.g., Shopify Development, WhatsApp AI Chatbots)"
          className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs md:col-span-4"
        />
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs md:col-span-3"
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={capabilityStatus}
          onChange={(e) => setCapabilityStatus(e.target.value)}
          className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs md:col-span-2"
        >
          <option value="CONFIRMED">CONFIRMED</option>
          <option value="PILOT">PILOT</option>
          <option value="PLANNED">PLANNED</option>
        </select>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-1 bg-[#111214] px-4 py-2 text-xs font-semibold text-white hover:bg-[#D94326] md:col-span-3"
        >
          <Plus className="h-3.5 w-3.5" /> Add Service Page
        </button>
        <input
          type="text"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Concise commercial summary..."
          className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs md:col-span-12"
        />
      </form>

      {/* Services Table */}
      <div className="overflow-x-auto border border-[#E5E3DC] bg-white text-[#111214]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E3DC] bg-[#FAF9F6] font-mono text-[11px] uppercase text-[#52565E]">
            <tr>
              <th className="p-3">Service &amp; Slug</th>
              <th className="p-3">Pillar / Category</th>
              <th className="p-3">Readiness</th>
              <th className="p-3">Visibility</th>
              <th className="p-3 text-right">Live</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3F1EB]">
            {services.map((s) => (
              <tr key={s.id}>
                <td className="p-3">
                  <p className="font-semibold">{s.title}</p>
                  <p className="font-mono text-[10px] text-[#767B84]">/services/{s.slug}</p>
                </td>
                <td className="p-3">{s.category?.name}</td>
                <td className="p-3">
                  <select
                    value={s.capabilityStatus}
                    onChange={(e) => updateService(s.id, { capabilityStatus: e.target.value })}
                    className="border border-[#E5E3DC] bg-[#FAF9F6] px-2 py-1 font-mono text-[11px]"
                  >
                    <option value="CONFIRMED">CONFIRMED</option>
                    <option value="PILOT">PILOT</option>
                    <option value="PLANNED">PLANNED</option>
                  </select>
                </td>
                <td className="p-3">
                  <button
                    type="button"
                    onClick={() => updateService(s.id, { published: !s.published })}
                    className={`px-2.5 py-1 font-mono text-[10px] ${
                      s.published
                        ? "bg-emerald-50 text-[#0F4C45]"
                        : "bg-neutral-100 text-[#767B84]"
                    }`}
                  >
                    {s.published ? "PUBLISHED" : "UNPUBLISHED"}
                  </button>
                </td>
                <td className="p-3 text-right">
                  <Link
                    href={`/services/${s.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-[#D94326] hover:underline"
                  >
                    View <ExternalLink className="h-3 w-3" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
