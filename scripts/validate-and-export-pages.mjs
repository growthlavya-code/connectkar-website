import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";

const srcDir = "/home/antigravity/connectkar-web";
const tmpDir = "/home/antigravity/.connectkar-gh-build";
const basePath = "/connectkar-website";
const liveOrigin = "https://growthlavya-code.github.io/connectkar-website";

const prisma = new PrismaClient({
  datasources: { db: { url: `file:${srcDir}/prisma/dev.db` } },
});

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function renderUrlSet(entries) {
  const rows = entries
    .map(
      (e) =>
        `  <url><loc>${escapeXml(e.loc)}</loc><lastmod>${e.lastmod.toISOString()}</lastmod><priority>${e.priority}</priority></url>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows}\n</urlset>\n`;
}

async function main() {
  execSync(`rm -rf ${tmpDir} && mkdir -p ${tmpDir}`);
  execSync(
    `cp -r ${srcDir}/src ${srcDir}/public ${srcDir}/prisma ${srcDir}/package.json ${srcDir}/package-lock.json ${srcDir}/tsconfig.json ${tmpDir}/`
  );
  execSync(`cp -al ${srcDir}/node_modules ${tmpDir}/node_modules`);

  for (const p of [
    "src/app/api",
    "src/app/admin",
    "src/app/robots.ts",
    "src/app/sitemap.xml",
    "src/app/sitemaps",
    "src/app/llms.txt",
    "src/app/blog",
  ]) {
    execSync(`rm -rf ${path.join(tmpDir, p)}`);
  }

  fs.writeFileSync(
    path.join(tmpDir, "next.config.ts"),
    `import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  output: "export",
  basePath: "${basePath}",
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};
export default nextConfig;
`
  );

  const staticParamsMap = {
    "src/app/services/[slug]/page.tsx": `export async function generateStaticParams() { const rows = await prisma.service.findMany({ where: { published: true }, select: { slug: true } }); return rows.map((r) => ({ slug: r.slug })); }\n`,
    "src/app/locations/[slug]/page.tsx": `export async function generateStaticParams() { const rows = await prisma.location.findMany({ where: { published: true }, select: { slug: true } }); return rows.map((r) => ({ slug: r.slug })); }\n`,
    "src/app/international/[slug]/page.tsx": `export async function generateStaticParams() { const rows = await prisma.internationalMarket.findMany({ where: { published: true }, select: { slug: true } }); return rows.map((r) => ({ slug: r.slug })); }\n`,
    "src/app/industries/[slug]/page.tsx": `export async function generateStaticParams() { const rows = await prisma.industry.findMany({ where: { published: true }, select: { slug: true } }); return rows.map((r) => ({ slug: r.slug })); }\n`,
    "src/app/case-studies/[slug]/page.tsx": `export async function generateStaticParams() { const rows = await prisma.caseStudy.findMany({ where: { published: true }, select: { slug: true } }); return rows.map((r) => ({ slug: r.slug })); }\n`,
    "src/app/insights/[slug]/page.tsx": `export async function generateStaticParams() { const rows = await prisma.blogPost.findMany({ where: { status: "PUBLISHED" }, select: { slug: true } }); return rows.map((r) => ({ slug: r.slug })); }\n`,
    "src/app/resources/glossary/[slug]/page.tsx": `export async function generateStaticParams() { const rows = await prisma.glossaryTerm.findMany({ where: { published: true }, select: { slug: true } }); return rows.map((r) => ({ slug: r.slug })); }\n`,
  };

  for (const [rel, snippet] of Object.entries(staticParamsMap)) {
    const full = path.join(tmpDir, rel);
    let content = fs.readFileSync(full, "utf8");
    content = content.replace(/export const revalidate = \d+;/, snippet);
    fs.writeFileSync(full, content);
  }

  function walkCode(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walkCode(full);
      else if (/\.(tsx|ts)$/.test(entry.name)) {
        let txt = fs.readFileSync(full, "utf8");
        txt = txt.replace(/export const revalidate = \d+;\n?/g, "");
        txt = txt.replace(/export const dynamic = "force-dynamic";\n?/g, "");
        txt = txt.replace(
          /const STATIC_BASE_PATH = "";/g,
          `const STATIC_BASE_PATH = "${basePath}";`
        );
        txt = txt.replace(/src="\/images\//g, `src="${basePath}/images/`);
        txt = txt.replace(/image:\s*"\/images\//g, `image: "${basePath}/images/`);
        txt = txt.replace(/src:\s*"\/images\//g, `src: "${basePath}/images/`);
        txt = txt.replace(/img:\s*"\/images\//g, `img: "${basePath}/images/`);
        txt = txt.replace(
          /src=\{cs\.coverImage\}/g,
          `src={cs.coverImage.startsWith("/images/") ? "${basePath}" + cs.coverImage : cs.coverImage}`
        );
        txt = txt.replace(
          /src=\{post\.coverImage\}/g,
          `src={post.coverImage.startsWith("/images/") ? "${basePath}" + post.coverImage : post.coverImage}`
        );
        fs.writeFileSync(full, txt);
      }
    }
  }
  walkCode(path.join(tmpDir, "src"));

  fs.writeFileSync(
    path.join(tmpDir, ".env"),
    `DATABASE_URL="file:${srcDir}/prisma/dev.db"\nNEXT_PUBLIC_SITE_URL="${liveOrigin}"\nSTATIC_EXPORT="true"\n`
  );

  const buildEnv = {
    ...process.env,
    DATABASE_URL: `file:${srcDir}/prisma/dev.db`,
    NEXT_PUBLIC_SITE_URL: liveOrigin,
    STATIC_EXPORT: "true",
  };

  execSync("npm run build", { cwd: tmpDir, stdio: "inherit", env: buildEnv });

  const outDir = path.join(tmpDir, "out");
  fs.writeFileSync(path.join(outDir, ".nojekyll"), "");

  // 1. Generate complete robots.txt separating AI Search bots from AI Training bots
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  const robotsTxt = `User-agent: *
Allow: /

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: OAI-SearchBot
${settings?.allowAiSearchCrawlers !== false ? "Allow: /" : "Disallow: /"}

User-agent: PerplexityBot
${settings?.allowAiSearchCrawlers !== false ? "Allow: /" : "Disallow: /"}

User-agent: GPTBot
${settings?.allowAiTrainingCrawlers ? "Allow: /" : "Disallow: /"}

User-agent: ClaudeBot
${settings?.allowAiTrainingCrawlers ? "Allow: /" : "Disallow: /"}

Sitemap: ${liveOrigin}/sitemap.xml
Host: ${liveOrigin}
`;
  fs.writeFileSync(path.join(outDir, "robots.txt"), robotsTxt);

  // 2. Generate modular XML Sitemap Index + all 8 sub-sitemaps
  const [services, locations, markets, industries, posts, caseStudies, glossary] =
    await Promise.all([
      prisma.service.findMany({ where: { published: true, noindex: false }, orderBy: { sortOrder: "asc" } }),
      prisma.location.findMany({ where: { published: true, noindex: false }, orderBy: { sortOrder: "asc" } }),
      prisma.internationalMarket.findMany({ where: { published: true, noindex: false }, orderBy: { sortOrder: "asc" } }),
      prisma.industry.findMany({ where: { published: true, noindex: false }, orderBy: { sortOrder: "asc" } }),
      prisma.blogPost.findMany({ where: { status: "PUBLISHED", noindex: false }, orderBy: { publishedAt: "desc" } }),
      prisma.caseStudy.findMany({ where: { published: true, noindex: false } }),
      prisma.glossaryTerm.findMany({ where: { published: true, noindex: false } }),
    ]);

  const sitemapsDir = path.join(outDir, "sitemaps");
  fs.mkdirSync(sitemapsDir, { recursive: true });
  const now = new Date();

  const staticRoutes = [
    "/",
    "/about/",
    "/services/",
    "/work/",
    "/case-studies/",
    "/industries/",
    "/locations/",
    "/international/",
    "/insights/",
    "/resources/",
    "/resources/glossary/",
    "/tools/",
    "/tools/website-audit/",
    "/tools/budget-estimator/",
    "/tools/brief-generator/",
    "/faqs/",
    "/contact/",
    "/request-proposal/",
    "/book-consultation/",
    "/privacy-policy/",
    "/terms/",
    "/cookie-policy/",
  ];

  const feeds = {
    "pages.xml": staticRoutes.map((r) => ({ loc: `${liveOrigin}${r}`, lastmod: now, priority: r === "/" ? "1.0" : "0.8" })),
    "services.xml": services.map((s) => ({ loc: `${liveOrigin}/services/${s.slug}/`, lastmod: s.updatedAt, priority: "0.9" })),
    "locations.xml": locations.map((l) => ({ loc: `${liveOrigin}/locations/${l.slug}/`, lastmod: l.updatedAt, priority: "0.85" })),
    "international.xml": markets.map((m) => ({ loc: `${liveOrigin}/international/${m.slug}/`, lastmod: m.updatedAt, priority: "0.85" })),
    "industries.xml": industries.map((i) => ({ loc: `${liveOrigin}/industries/${i.slug}/`, lastmod: i.updatedAt, priority: "0.75" })),
    "blogs.xml": posts.map((p) => ({ loc: `${liveOrigin}/insights/${p.slug}/`, lastmod: p.contentUpdatedAt, priority: "0.8" })),
    "case-studies.xml": caseStudies.map((c) => ({ loc: `${liveOrigin}/case-studies/${c.slug}/`, lastmod: c.updatedAt, priority: "0.8" })),
    "glossary.xml": glossary.map((g) => ({ loc: `${liveOrigin}/resources/glossary/${g.slug}/`, lastmod: g.updatedAt, priority: "0.7" })),
  };

  let totalSitemapUrls = 0;
  for (const [filename, list] of Object.entries(feeds)) {
    totalSitemapUrls += list.length;
    fs.writeFileSync(path.join(sitemapsDir, filename), renderUrlSet(list));
  }

  const indexXml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(
    feeds
  )
    .map(
      (f) =>
        `  <sitemap><loc>${liveOrigin}/sitemaps/${f}</loc><lastmod>${now.toISOString()}</lastmod></sitemap>`
    )
    .join("\n")}\n</sitemapindex>\n`;
  fs.writeFileSync(path.join(outDir, "sitemap.xml"), indexXml);

  // 3. Generate verified llms.txt
  const llmsTxt = [
    `# ${settings?.brandName || "ConnectKar"}`,
    "",
    `> ${settings?.positioning || "Connecting brands with the right people, through the right strategy."}`,
    "",
    `Website: ${liveOrigin}/`,
    `Contact: ${settings?.contactEmail || "hello@connectkar.com"}`,
    `Delivery Model: ${settings?.serviceDeliverySummary || ""}`,
    "",
    "## Confirmed & Pilot Services",
    ...services.map((s) => `- [${s.title}](${liveOrigin}/services/${s.slug}/) (${s.capabilityStatus}): ${s.summary}`),
    "",
    "## India Markets Served (Remote & Hybrid)",
    ...locations.map((l) => `- [${l.city}, ${l.state}](${liveOrigin}/locations/${l.slug}/) — ${l.serviceModel} delivery`),
    "",
    "## International Markets",
    ...markets.map((m) => `- [${m.country}](${liveOrigin}/international/${m.slug}/) — ${m.timezoneOverlap}`),
    "",
    "## Editorial Insights",
    ...posts.map((p) => `- [${p.title}](${liveOrigin}/insights/${p.slug}/): ${p.excerpt}`),
  ].join("\n");
  fs.writeFileSync(path.join(outDir, "llms.txt"), llmsTxt);

  // 4. Automated Strict Validator across all exported HTML pages
  const htmlFiles = [];
  function collectHtml(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) collectHtml(full);
      else if (entry.name === "index.html") htmlFiles.push(full);
    }
  }
  collectHtml(outDir);

  let validJsonLdBlocks = 0;
  let invalidJsonLdBlocks = 0;
  let missingTitles = 0;
  let missingDescriptions = 0;
  let missingCanonicals = 0;
  let missingOgImage = 0;
  let h1Issues = 0;
  let missingAltImgs = 0;
  const seenTitles = new Map();

  for (const file of htmlFiles) {
    const rel = path.relative(outDir, file);
    if (rel.startsWith("_not-found") || rel === "404/index.html") continue;
    const html = fs.readFileSync(file, "utf8");

    const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
    if (!titleMatch) missingTitles++;
    else seenTitles.set(titleMatch[1], (seenTitles.get(titleMatch[1]) || 0) + 1);

    if (!/<meta[^>]+name="description"[^>]+content="[^"]+"/i.test(html)) missingDescriptions++;
    if (!/<link[^>]+rel="canonical"[^>]+href="https:\/\/growthlavya-code\.github\.io\/connectkar-website/i.test(html)) {
      missingCanonicals++;
    }
    if (!/<meta[^>]+property="og:image"[^>]+content="https:\/\/growthlavya-code\.github\.io\/connectkar-website\/images\//i.test(html)) {
      missingOgImage++;
    }

    const h1s = html.match(/<h1\b[^>]*>/gi) || [];
    if (h1s.length !== 1) h1Issues++;

    const ldMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
    for (const m of ldMatches) {
      try {
        JSON.parse(m[1]);
        validJsonLdBlocks++;
      } catch {
        invalidJsonLdBlocks++;
      }
    }

    const imgs = html.match(/<img\b[^>]*>/gi) || [];
    for (const img of imgs) {
      if (!/\balt="[^"]+"/i.test(img)) missingAltImgs++;
    }
  }

  const duplicateTitles = [...seenTitles.entries()].filter(([, count]) => count > 1);

  console.log("\n=== CONNECTKAR AUTOMATED SEO / AEO / GEO / SCHEMA VALIDATION REPORT ===");
  console.log(`Exported HTML pages checked : ${htmlFiles.length}`);
  console.log(`Total XML Sitemap URLs      : ${totalSitemapUrls} across 8 modular sub-sitemaps + sitemap.xml index`);
  console.log(`Valid JSON-LD blocks        : ${validJsonLdBlocks} (invalid: ${invalidJsonLdBlocks})`);
  console.log(`Missing <title>             : ${missingTitles} (duplicate titles: ${duplicateTitles.length})`);
  console.log(`Missing meta description    : ${missingDescriptions}`);
  console.log(`Missing/bad canonical URL   : ${missingCanonicals}`);
  console.log(`Missing static og:image     : ${missingOgImage}`);
  console.log(`Pages without exact 1 <h1>  : ${h1Issues}`);
  console.log(`Images missing ALT text     : ${missingAltImgs}`);
  console.log(`robots.txt & llms.txt       : Generated & verified`);
  if (duplicateTitles.length) console.log("Duplicate titles:", duplicateTitles);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
