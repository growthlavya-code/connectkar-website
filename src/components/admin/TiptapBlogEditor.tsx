"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import LinkExt from "@tiptap/extension-link";
import ImageExt from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  Quote,
  Table as TableIcon,
  Undo,
  Redo,
  Sparkles,
  Smartphone,
  Monitor,
  History,
  Save,
  Plus,
  Trash2,
  Image as ImageIcon,
} from "lucide-react";
import { slugify } from "@/lib/utils";

interface Revision {
  id: string;
  title: string;
  editorEmail: string;
  note: string;
  createdAt: string;
}

interface BlogEditorProps {
  initialPost?: {
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    contentHtml: string;
    category: string;
    tags: string[];
    coverImage: string;
    coverImageAlt: string;
    authorId: string;
    status: string;
    featured: boolean;
    faqs: Array<{ question: string; answer: string }>;
    relatedServices: string[];
    seoTitle: string;
    metaDescription: string;
    canonicalUrl: string;
    primaryKeyword: string;
    ogImage: string;
    noindex: boolean;
    scheduledAt: string;
    revisions: Revision[];
  };
  authors: Array<{ id: string; name: string }>;
  services: Array<{ slug: string; shortTitle: string }>;
}

const WORKFLOW_STATUSES = [
  "DRAFT",
  "EDITORIAL_REVIEW",
  "SEO_REVIEW",
  "APPROVED",
  "SCHEDULED",
  "PUBLISHED",
  "ARCHIVED",
];

export function TiptapBlogEditor({ initialPost, authors, services }: BlogEditorProps) {
  const router = useRouter();
  const isNew = !initialPost;

  const [title, setTitle] = useState(initialPost?.title || "");
  const [slug, setSlug] = useState(initialPost?.slug || "");
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt || "");
  const [category, setCategory] = useState(initialPost?.category || "Marketing Strategy");
  const [tagsText, setTagsText] = useState(initialPost?.tags?.join(", ") || "");
  const [coverImage, setCoverImage] = useState(initialPost?.coverImage || "/images/hero-studio.jpg");
  const [coverImageAlt, setCoverImageAlt] = useState(initialPost?.coverImageAlt || "");
  const [authorId, setAuthorId] = useState(initialPost?.authorId || authors[0]?.id || "");
  const [status, setStatus] = useState(initialPost?.status || "DRAFT");
  const [featured, setFeatured] = useState(initialPost?.featured || false);
  const [scheduledAt, setScheduledAt] = useState(initialPost?.scheduledAt || "");
  const [relatedServices, setRelatedServices] = useState<string[]>(
    initialPost?.relatedServices || []
  );
  const [faqs, setFaqs] = useState<Array<{ question: string; answer: string }>>(
    initialPost?.faqs || []
  );

  // Search Engine Listing Editor fields
  const [seoTitle, setSeoTitle] = useState(initialPost?.seoTitle || "");
  const [metaDescription, setMetaDescription] = useState(initialPost?.metaDescription || "");
  const [canonicalUrl, setCanonicalUrl] = useState(initialPost?.canonicalUrl || "");
  const [primaryKeyword, setPrimaryKeyword] = useState(initialPost?.primaryKeyword || "");
  const [noindex, setNoindex] = useState(initialPost?.noindex || false);
  const [createRedirect, setCreateRedirect] = useState(true);

  const [previewMode, setPreviewMode] = useState<"edit" | "desktop" | "mobile">("edit");
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiNotice, setAiNotice] = useState("");
  const [wordCount, setWordCount] = useState(0);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Underline,
      LinkExt.configure({ openOnClick: false }),
      ImageExt,
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({
        placeholder: "Write original, helpful marketing insights with clear H2/H3 structure...",
      }),
    ],
    content: initialPost?.contentHtml || "<p></p>",
    onUpdate({ editor: ed }) {
      const text = ed.getText().trim();
      setWordCount(text ? text.split(/\s+/).length : 0);
    },
  });

  useEffect(() => {
    if (editor) {
      const text = editor.getText().trim();
      setWordCount(text ? text.split(/\s+/).length : 0);
    }
  }, [editor]);

  const slugChanged = Boolean(initialPost && slug && slug !== initialPost.slug);
  const readingTime = Math.max(1, Math.ceil(wordCount / 220));

  async function saveArticle() {
    if (!title.trim()) {
      setStatusMessage("Article title is required.");
      return;
    }
    setSaving(true);
    setStatusMessage("");
    const contentHtml = editor?.getHTML() || "<p></p>";
    const payload = {
      id: initialPost?.id,
      title,
      slug: slug || slugify(title),
      excerpt,
      contentHtml,
      category,
      tags: tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      coverImage,
      coverImageAlt: coverImageAlt || title,
      authorId,
      status,
      featured,
      scheduledAt: scheduledAt || null,
      relatedServices,
      faqs: faqs.filter((f) => f.question.trim() && f.answer.trim()),
      seoTitle: seoTitle || `${title} | ConnectKar`,
      metaDescription: metaDescription || excerpt || title,
      canonicalUrl,
      primaryKeyword,
      noindex,
      createRedirect,
    };

    try {
      const res = await fetch("/api/admin/blog", {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMessage(data.error || "Save failed.");
      } else {
        setStatusMessage(
          data.redirectCreated
            ? "Saved! Permanent 301 redirect created automatically & sitemap refreshed."
            : "Saved! Public cache & XML sitemap updated."
        );
        if (isNew && data.post?.id) {
          router.push(`/admin/blog/${data.post.id}`);
        } else {
          router.refresh();
        }
      }
    } finally {
      setSaving(false);
    }
  }

  async function runAiWritingAssistant() {
    setAiLoading(true);
    setAiNotice("");
    try {
      const res = await fetch("/api/admin/ai-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: title || "B2B SEO & AI Search Strategy", primaryKeyword }),
      });
      const data = await res.json();
      if (res.ok) {
        setAiNotice(data.editorialNotice);
        if (!seoTitle) setSeoTitle(data.seoTitleSuggestion);
        if (!metaDescription) setMetaDescription(data.metaDescriptionSuggestion);
        if (editor && editor.getText().trim().length < 20) {
          editor.commands.setContent(data.outlineHtml);
        } else if (editor) {
          editor.chain().focus().insertContent(data.outlineHtml).run();
        }
        if (faqs.length === 0 && Array.isArray(data.suggestedFaqs)) {
          setFaqs(data.suggestedFaqs);
        }
      }
    } finally {
      setAiLoading(false);
    }
  }

  async function restoreRevision(revisionId: string) {
    if (!initialPost) return;
    const res = await fetch("/api/admin/blog", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: initialPost.id, restoreRevisionId: revisionId }),
    });
    if (res.ok) {
      const data = await res.json();
      setTitle(data.post.title);
      setExcerpt(data.post.excerpt);
      editor?.commands.setContent(data.post.contentHtml);
      setStatusMessage("Previous revision restored.");
    }
  }

  const insertImageUrl = () => {
    const url = window.prompt("Enter image path or URL (e.g., /images/brand-identity.jpg):", "/images/brand-identity.jpg");
    if (!url) return;
    const alt = window.prompt("Enter descriptive image ALT text:", title) || title;
    editor?.chain().focus().setImage({ src: url, alt }).run();
  };

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E3DC] pb-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[#D94326]">
            Shopify-Style Blog CMS
          </p>
          <h1 className="text-2xl font-semibold">
            {isNew ? "Create New Article" : `Editing: ${title}`}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex border border-[#E5E3DC] bg-white text-xs text-[#111214]">
            <button
              type="button"
              onClick={() => setPreviewMode("edit")}
              className={`px-3 py-1.5 ${previewMode === "edit" ? "bg-[#111214] text-white" : ""}`}
            >
              Editor
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode("desktop")}
              className={`inline-flex items-center gap-1 px-3 py-1.5 ${
                previewMode === "desktop" ? "bg-[#111214] text-white" : ""
              }`}
            >
              <Monitor className="h-3.5 w-3.5" /> Desktop
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode("mobile")}
              className={`inline-flex items-center gap-1 px-3 py-1.5 ${
                previewMode === "mobile" ? "bg-[#111214] text-white" : ""
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" /> Mobile
            </button>
          </div>
          <button
            type="button"
            onClick={runAiWritingAssistant}
            disabled={aiLoading}
            className="inline-flex items-center gap-1.5 border border-[#0F4C45] bg-white px-3.5 py-2 text-xs font-medium text-[#0F4C45] hover:bg-[#0F4C45] hover:text-white"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {aiLoading ? "Drafting..." : "AI Writing Assistant"}
          </button>
          <button
            type="button"
            onClick={saveArticle}
            disabled={saving}
            className="inline-flex items-center gap-1.5 bg-[#111214] px-5 py-2 text-xs font-semibold text-white hover:bg-[#D94326] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save Article"}
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="border border-[#0F4C45]/30 bg-white px-4 py-2.5 text-xs font-medium text-[#0F4C45]">
          {statusMessage}
        </div>
      )}

      {aiNotice && (
        <div className="border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
          {aiNotice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Main Editor Column */}
        <div className="space-y-6 lg:col-span-8">
          <div className="border border-[#E5E3DC] bg-white p-6 text-[#111214]">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#52565E]">
              Article Title (H1)
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (isNew && !slug) setSlug(slugify(e.target.value));
              }}
              placeholder="e.g., How Indian SaaS Brands Win AI Search Visibility"
              className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-4 py-3 text-lg font-semibold focus:border-[#111214] focus:bg-white focus:outline-none"
            />

            <label className="mb-1.5 mt-5 block text-xs font-semibold uppercase tracking-wider text-[#52565E]">
              Excerpt / Summary
            </label>
            <textarea
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Concise 1–2 sentence executive summary..."
              className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3.5 py-2.5 text-sm"
            />

            {/* Rich Text Toolbar */}
            {previewMode === "edit" ? (
              <div className="mt-5">
                <div className="flex flex-wrap items-center gap-1 border border-b-0 border-[#E5E3DC] bg-[#FAF9F6] p-2">
                  <button
                    type="button"
                    onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
                    className="rounded px-2 py-1 text-xs font-bold hover:bg-white"
                  >
                    H2
                  </button>
                  <button
                    type="button"
                    onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
                    className="rounded px-2 py-1 text-xs font-bold hover:bg-white"
                  >
                    H3
                  </button>
                  <button
                    type="button"
                    onClick={() => editor?.chain().focus().toggleBold().run()}
                    className="rounded p-1.5 hover:bg-white"
                    title="Bold"
                  >
                    <Bold className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => editor?.chain().focus().toggleItalic().run()}
                    className="rounded p-1.5 hover:bg-white"
                    title="Italic"
                  >
                    <Italic className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => editor?.chain().focus().toggleUnderline().run()}
                    className="rounded p-1.5 hover:bg-white"
                    title="Underline"
                  >
                    <UnderlineIcon className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => editor?.chain().focus().toggleBulletList().run()}
                    className="rounded p-1.5 hover:bg-white"
                    title="Bullet list"
                  >
                    <List className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                    className="rounded p-1.5 hover:bg-white"
                    title="Ordered list"
                  >
                    <ListOrdered className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => editor?.chain().focus().toggleBlockquote().run()}
                    className="rounded p-1.5 hover:bg-white"
                    title="Blockquote"
                  >
                    <Quote className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      editor?.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
                    }
                    className="rounded p-1.5 hover:bg-white"
                    title="Insert comparison table"
                  >
                    <TableIcon className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={insertImageUrl}
                    className="rounded p-1.5 hover:bg-white"
                    title="Insert image with ALT"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => editor?.chain().focus().undo().run()}
                    className="ml-auto rounded p-1.5 hover:bg-white"
                    title="Undo"
                  >
                    <Undo className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => editor?.chain().focus().redo().run()}
                    className="rounded p-1.5 hover:bg-white"
                    title="Redo"
                  >
                    <Redo className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="ck-prose border border-[#E5E3DC] bg-white p-5">
                  <EditorContent editor={editor} />
                </div>
                <div className="mt-2 flex justify-between font-mono text-[11px] text-[#767B84]">
                  <span>
                    {wordCount} words • {readingTime} min read
                  </span>
                  <span>HTML Sanitized on Save</span>
                </div>
              </div>
            ) : (
              <div
                className={`mt-5 border border-[#E5E3DC] bg-[#FAF9F6] p-6 ${
                  previewMode === "mobile" ? "mx-auto max-w-[380px]" : ""
                }`}
              >
                <p className="font-mono text-[10px] uppercase text-[#D94326]">{category}</p>
                <h2 className="mt-2 text-2xl font-semibold text-[#111214]">{title}</h2>
                <div
                  className="ck-prose mt-4"
                  dangerouslySetInnerHTML={{ __html: editor?.getHTML() || "" }}
                />
              </div>
            )}
          </div>

          {/* Reusable FAQ Blocks (AEO) */}
          <div className="border border-[#E5E3DC] bg-white p-6 text-[#111214]">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold">Reusable FAQ Blocks (AEO + FAQPage Schema)</h2>
                <p className="text-xs text-[#767B84]">
                  Automatically renders structured FAQ sections and JSON-LD markup on the article page.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFaqs((prev) => [...prev, { question: "", answer: "" }])}
                className="inline-flex items-center gap-1 border border-[#111214] px-3 py-1.5 text-xs font-medium"
              >
                <Plus className="h-3.5 w-3.5" /> Add FAQ
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {faqs.map((faq, idx) => (
                <div key={idx} className="space-y-2 border border-[#E5E3DC] bg-[#FAF9F6] p-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => {
                        const copy = [...faqs];
                        copy[idx].question = e.target.value;
                        setFaqs(copy);
                      }}
                      placeholder="Question..."
                      className="flex-1 border border-[#E5E3DC] bg-white px-3 py-1.5 text-xs font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-1 text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) => {
                      const copy = [...faqs];
                      copy[idx].answer = e.target.value;
                      setFaqs(copy);
                    }}
                    placeholder="Concise, factual answer..."
                    className="w-full border border-[#E5E3DC] bg-white px-3 py-1.5 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Search Engine Listing Editor (Shopify-style) */}
          <div className="border border-[#E5E3DC] bg-white p-6 text-[#111214]">
            <h2 className="text-base font-semibold">Search Engine Listing Preview &amp; SEO</h2>
            <div className="mt-4 border border-[#E5E3DC] bg-[#FAF9F6] p-4">
              <p className="text-xs text-[#0F4C45]">
                https://connectkar.com/insights/{slug || slugify(title) || "article-handle"}
              </p>
              <p className="mt-1 text-lg font-medium text-[#1A0DAB]">
                {seoTitle || `${title || "Article Title"} | ConnectKar`}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#52565E]">
                {metaDescription || excerpt || "Enter a compelling meta description (120–160 characters)."}
              </p>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#52565E]">
                  SEO Title ({seoTitle.length}/65)
                </label>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#52565E]">
                  URL Handle (/insights/...)
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(slugify(e.target.value))}
                  className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 font-mono text-xs"
                />
              </div>
            </div>

            {slugChanged && (
              <label className="mt-3 flex items-center gap-2 border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                <input
                  type="checkbox"
                  checked={createRedirect}
                  onChange={(e) => setCreateRedirect(e.target.checked)}
                />
                <span>
                  URL handle changed from <strong>/insights/{initialPost?.slug}</strong>. Automatically
                  create a permanent 301 redirect?
                </span>
              </label>
            )}

            <div className="mt-4">
              <label className="mb-1 block text-xs font-semibold text-[#52565E]">
                Meta Description ({metaDescription.length}/160)
              </label>
              <textarea
                rows={2}
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs"
              />
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#52565E]">
                  Primary Target Keyword
                </label>
                <input
                  type="text"
                  value={primaryKeyword}
                  onChange={(e) => setPrimaryKeyword(e.target.value)}
                  className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#52565E]">
                  Canonical URL Override (Optional)
                </label>
                <input
                  type="text"
                  value={canonicalUrl}
                  onChange={(e) => setCanonicalUrl(e.target.value)}
                  placeholder="Leave blank for automatic canonical"
                  className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <label className="mt-4 flex items-center gap-2 text-xs text-[#52565E]">
              <input
                type="checkbox"
                checked={noindex}
                onChange={(e) => setNoindex(e.target.checked)}
              />
              <span>Set noindex (excludes this article from search engines &amp; XML sitemap)</span>
            </label>
          </div>
        </div>

        {/* Right Sidebar: Workflow, Author, Media, Revisions */}
        <div className="space-y-6 lg:col-span-4">
          <div className="space-y-4 border border-[#E5E3DC] bg-white p-5 text-[#111214]">
            <h2 className="text-sm font-semibold">Publishing Workflow</h2>
            <div>
              <label className="mb-1 block text-xs text-[#52565E]">Workflow Stage</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs font-medium"
              >
                {WORKFLOW_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace("_", " ")}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#52565E]">Author</label>
              <select
                value={authorId}
                onChange={(e) => setAuthorId(e.target.value)}
                className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs"
              >
                {authors.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#52565E]">Category</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#52565E]">Tags (comma separated)</label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#52565E]">Schedule Publish (Optional)</label>
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs"
              />
            </div>
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              <span>Featured article on homepage</span>
            </label>
          </div>

          <div className="space-y-3 border border-[#E5E3DC] bg-white p-5 text-[#111214]">
            <h2 className="text-sm font-semibold">Featured Image &amp; ALT</h2>
            <input
              type="text"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="/images/hero-studio.jpg"
              className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs"
            />
            <input
              type="text"
              value={coverImageAlt}
              onChange={(e) => setCoverImageAlt(e.target.value)}
              placeholder="Descriptive ALT text (required for accessibility)"
              className="w-full border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs"
            />
          </div>

          <div className="space-y-2 border border-[#E5E3DC] bg-white p-5 text-[#111214]">
            <h2 className="text-sm font-semibold">Related Services (Internal Links)</h2>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {services.map((s) => {
                const active = relatedServices.includes(s.slug);
                return (
                  <button
                    key={s.slug}
                    type="button"
                    onClick={() =>
                      setRelatedServices((prev) =>
                        prev.includes(s.slug)
                          ? prev.filter((x) => x !== s.slug)
                          : [...prev, s.slug]
                      )
                    }
                    className={`border px-2 py-1 text-[11px] ${
                      active ? "border-[#111214] bg-[#111214] text-white" : "border-[#E5E3DC]"
                    }`}
                  >
                    {s.shortTitle}
                  </button>
                );
              })}
            </div>
          </div>

          {initialPost && initialPost.revisions.length > 0 && (
            <div className="border border-[#E5E3DC] bg-white p-5 text-[#111214]">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                <History className="h-4 w-4 text-[#D94326]" />
                Revision History
              </h2>
              <div className="mt-3 space-y-2">
                {initialPost.revisions.map((rev) => (
                  <div
                    key={rev.id}
                    className="flex items-center justify-between border-b border-[#F3F1EB] pb-2 text-[11px]"
                  >
                    <div>
                      <p className="font-medium">{rev.note || "Snapshot"}</p>
                      <p className="text-[#767B84]">
                        {rev.editorEmail} • {new Date(rev.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => restoreRevision(rev.id)}
                      className="text-[#D94326] hover:underline"
                    >
                      Restore
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
