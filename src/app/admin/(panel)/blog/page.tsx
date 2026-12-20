"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Copy, Trash2, ExternalLink } from "lucide-react";

interface PostRow {
  id: string;
  slug: string;
  title: string;
  category: string;
  status: string;
  wordCount: number;
  readingTime: number;
  updatedAt: string;
  author: { name: string };
}

export default function AdminBlogListPage() {
  const [posts, setPosts] = useState<PostRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/admin/blog");
    if (res.ok) {
      const data = await res.json();
      setPosts(data.posts || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = posts.filter((p) => {
    if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
    if (search.trim() && !p.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  async function bulkUpdate(bulkStatus: string) {
    if (!selected.length) return;
    await fetch("/api/admin/blog", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bulkIds: selected, bulkStatus }),
    });
    setSelected([]);
    load();
  }

  async function duplicatePost(id: string) {
    await fetch("/api/admin/blog", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "duplicate", id }),
    });
    load();
  }

  async function deletePost(id: string, title: string) {
    if (!window.confirm(`Permanently delete "${title}"? This action cannot be undone.`)) return;
    await fetch(`/api/admin/blog?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#D94326]">
            Editorial Blog CMS
          </p>
          <h1 className="mt-1 text-2xl font-semibold">Articles, Workflow &amp; SEO</h1>
        </div>
        <Link
          href="/admin/blog/new"
          className="inline-flex items-center gap-1.5 bg-[#111214] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#D94326]"
        >
          <Plus className="h-4 w-4" /> New Article
        </Link>
      </div>

      {/* Filters & Bulk Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#E5E3DC] bg-white p-4 text-[#111214]">
        <div className="flex flex-wrap gap-1.5">
          {["ALL", "PUBLISHED", "DRAFT", "EDITORIAL_REVIEW", "SEO_REVIEW", "SCHEDULED"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-medium ${
                statusFilter === st ? "bg-[#111214] text-white" : "bg-[#FAF9F6] text-[#52565E]"
              }`}
            >
              {st.replace("_", " ")}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {selected.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => bulkUpdate("PUBLISHED")}
                className="bg-[#0F4C45] px-3 py-1.5 text-xs font-semibold text-white"
              >
                Publish ({selected.length})
              </button>
              <button
                type="button"
                onClick={() => bulkUpdate("DRAFT")}
                className="border border-[#E5E3DC] px-3 py-1.5 text-xs"
              >
                Move to Draft
              </button>
            </>
          )}
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter articles..."
            className="border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-1.5 text-xs"
          />
        </div>
      </div>

      {/* Article Table */}
      <div className="overflow-x-auto border border-[#E5E3DC] bg-white text-[#111214]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E3DC] bg-[#FAF9F6] font-mono text-[11px] uppercase text-[#52565E]">
            <tr>
              <th className="w-10 p-3">
                <input
                  type="checkbox"
                  aria-label="Select all"
                  checked={selected.length > 0 && selected.length === filtered.length}
                  onChange={(e) =>
                    setSelected(e.target.checked ? filtered.map((p) => p.id) : [])
                  }
                />
              </th>
              <th className="p-3">Title &amp; Handle</th>
              <th className="p-3">Author</th>
              <th className="p-3">Status</th>
              <th className="p-3">Length</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3F1EB]">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-[#767B84]">
                  Loading articles...
                </td>
              </tr>
            ) : (
              filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAF9F6]">
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={selected.includes(p.id)}
                      onChange={(e) =>
                        setSelected((prev) =>
                          e.target.checked ? [...prev, p.id] : prev.filter((x) => x !== p.id)
                        )
                      }
                    />
                  </td>
                  <td className="p-3">
                    <Link
                      href={`/admin/blog/${p.id}`}
                      prefetch={false}
                      className="font-semibold text-[#111214] hover:text-[#D94326]"
                    >
                      {p.title}
                    </Link>
                    <p className="font-mono text-[10px] text-[#767B84]">
                      /insights/{p.slug} • {p.category}
                    </p>
                  </td>
                  <td className="p-3">{p.author?.name}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 font-mono text-[10px] uppercase ${
                        p.status === "PUBLISHED"
                          ? "bg-emerald-50 text-[#0F4C45]"
                          : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="p-3 font-mono text-[11px] text-[#52565E]">
                    {p.wordCount}w / {p.readingTime}m
                  </td>
                  <td className="p-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/admin/blog/${p.id}`}
                        prefetch={false}
                        className="border border-[#E5E3DC] px-2 py-0.5 text-[11px] font-medium text-[#111214] hover:border-[#111214]"
                      >
                        Edit
                      </Link>
                      {p.status === "PUBLISHED" && (
                        <Link
                          href={`/insights/${p.slug}`}
                          target="_blank"
                          title="View live"
                          className="p-1 text-[#52565E] hover:text-[#111214]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => duplicatePost(p.id)}
                        title="Duplicate"
                        className="p-1 text-[#52565E] hover:text-[#111214]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePost(p.id, p.title)}
                        title="Delete"
                        className="p-1 text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
