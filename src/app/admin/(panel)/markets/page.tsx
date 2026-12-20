"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, ExternalLink } from "lucide-react";

interface LocationRow {
  id: string;
  slug: string;
  city: string;
  state: string;
  tier: string;
  serviceModel: string;
  published: boolean;
}

interface IntlRow {
  id: string;
  slug: string;
  country: string;
  region: string;
  currency: string;
  published: boolean;
}

interface IndustryRow {
  id: string;
  slug: string;
  name: string;
  published: boolean;
}

export default function AdminMarketsPage() {
  const [locations, setLocations] = useState<LocationRow[]>([]);
  const [international, setInternational] = useState<IntlRow[]>([]);
  const [industries, setIndustries] = useState<IndustryRow[]>([]);

  const [newCity, setNewCity] = useState("");
  const [newState, setNewState] = useState("");
  const [newTier, setNewTier] = useState("TIER_2");

  async function load() {
    const res = await fetch("/api/admin/markets");
    if (res.ok) {
      const data = await res.json();
      setLocations(data.locations || []);
      setInternational(data.international || []);
      setIndustries(data.industries || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function addCity(e: React.FormEvent) {
    e.preventDefault();
    if (!newCity.trim()) return;
    await fetch("/api/admin/markets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "location",
        city: newCity,
        state: newState || "India",
        tier: newTier,
        serviceModel: "REMOTE",
        intro: `Serving businesses across ${newCity} via structured remote strategy, SEO, branding, and performance marketing.`,
      }),
    });
    setNewCity("");
    setNewState("");
    load();
  }

  async function togglePublish(kind: string, id: string, published: boolean) {
    await fetch("/api/admin/markets", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id, published }),
    });
    load();
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
          Scalable Market CMS
        </p>
        <h1 className="mt-1 text-2xl font-semibold">
          India Cities, International Markets &amp; Industries
        </h1>
      </div>

      {/* India Locations */}
      <section className="space-y-4 border border-[#E5E3DC] bg-white p-6 text-[#111214]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold">India Served Cities (Remote / Hybrid / Office)</h2>
          <form onSubmit={addCity} className="flex flex-wrap gap-2">
            <input
              required
              type="text"
              value={newCity}
              onChange={(e) => setNewCity(e.target.value)}
              placeholder="Add City (e.g., Jaipur, Kochi)"
              className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-1.5 text-xs"
            />
            <input
              type="text"
              value={newState}
              onChange={(e) => setNewState(e.target.value)}
              placeholder="State"
              className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-1.5 text-xs"
            />
            <select
              value={newTier}
              onChange={(e) => setNewTier(e.target.value)}
              className="border border-[#E5E3DC] bg-[#FAF9F6] px-2 py-1.5 text-xs"
            >
              <option value="TIER_1">Tier 1</option>
              <option value="TIER_2">Tier 2</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 bg-[#111214] px-3 py-1.5 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add City
            </button>
          </form>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {locations.map((loc) => (
            <div key={loc.id} className="flex items-center justify-between border border-[#E5E3DC] bg-[#FAF9F6] p-4 text-xs">
              <div>
                <p className="font-semibold">
                  {loc.city} <span className="font-normal text-[#767B84]">({loc.state})</span>
                </p>
                <p className="font-mono text-[10px] text-[#767B84]">
                  {loc.tier} • {loc.serviceModel}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => togglePublish("location", loc.id, !loc.published)}
                  className={`px-2 py-0.5 font-mono text-[10px] ${
                    loc.published ? "bg-emerald-100 text-[#0F4C45]" : "bg-neutral-200 text-[#52565E]"
                  }`}
                >
                  {loc.published ? "LIVE" : "HIDDEN"}
                </button>
                <Link href={`/locations/${loc.slug}`} target="_blank">
                  <ExternalLink className="h-3.5 w-3.5 text-[#52565E]" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* International Markets */}
      <section className="space-y-4 border border-[#E5E3DC] bg-white p-6 text-[#111214]">
        <h2 className="text-base font-semibold">International Country Pages</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {international.map((m) => (
            <div key={m.id} className="flex items-center justify-between border border-[#E5E3DC] bg-[#FAF9F6] p-4 text-xs">
              <div>
                <p className="font-semibold">{m.country}</p>
                <p className="font-mono text-[10px] text-[#767B84]">
                  {m.region} • {m.currency}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => togglePublish("international", m.id, !m.published)}
                  className={`px-2 py-0.5 font-mono text-[10px] ${
                    m.published ? "bg-emerald-100 text-[#0F4C45]" : "bg-neutral-200 text-[#52565E]"
                  }`}
                >
                  {m.published ? "LIVE" : "HIDDEN"}
                </button>
                <Link href={`/international/${m.slug}`} target="_blank">
                  <ExternalLink className="h-3.5 w-3.5 text-[#52565E]" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Industries */}
      <section className="space-y-4 border border-[#E5E3DC] bg-white p-6 text-[#111214]">
        <h2 className="text-base font-semibold">Industries We Serve</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {industries.map((ind) => (
            <div key={ind.id} className="flex items-center justify-between border border-[#E5E3DC] bg-[#FAF9F6] p-4 text-xs">
              <span className="font-semibold">{ind.name}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => togglePublish("industry", ind.id, !ind.published)}
                  className={`px-2 py-0.5 font-mono text-[10px] ${
                    ind.published ? "bg-emerald-100 text-[#0F4C45]" : "bg-neutral-200 text-[#52565E]"
                  }`}
                >
                  {ind.published ? "LIVE" : "HIDDEN"}
                </button>
                <Link href={`/industries/${ind.slug}`} target="_blank">
                  <ExternalLink className="h-3.5 w-3.5 text-[#52565E]" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
