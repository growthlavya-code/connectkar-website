# ConnectKar — Corporate Website, SEO/AEO/GEO Platform, AI Tools & Admin CRM/CMS

Production-ready **Next.js App Router + TypeScript + Tailwind CSS + Prisma** corporate acquisition platform for **ConnectKar**.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/import?s=https://github.com/growthlavya-code/connectkar-website)

## Key Modules

- **Public Agency Website**: Editorial 10-section Homepage, Service Mega Menu, 12+ dedicated Service Pages (Core Marketing + AI Search Optimization GEO/AEO/LLMO Hub + India Market Entry), Priority India City Pages (Mumbai, Bengaluru, Chennai, Delhi NCR, Hyderabad, Pune), International Hub & Country Pages (US, UK, UAE, Canada, Australia, Singapore), Industries, Case Studies, Insights Blog, Emerging Marketing Glossary, FAQs, Contact, Proposal & Consultation booking.
- **Technical SEO & Automatic XML Sitemap Engine**: Modular dynamic sitemaps (`/sitemap.xml` + `/sitemaps/*.xml`), dynamic `robots.txt` separating AI search bots from training bots, optional `/llms.txt`, dynamic Open Graph images (`/api/og`), and JSON-LD entity graphs.
- **Interactive AI Experience**: Grounded AI Marketing Consultant widget, SSRF-safe public Website Marketing Audit (`/tools/website-audit`), DB-driven Marketing Budget Estimator (`/tools/budget-estimator`), and AI Project Brief Generator (`/tools/brief-generator`).
- **Shopify-Inspired Admin Panel & Standalone CRM (`/admin`)**:
  - 9-role RBAC authentication (`/admin/login`)
  - Kanban + Table CRM Pipeline, duplicate merge, Clients, Automation Rules, CSV export & real CRM Reports
  - Tiptap Blog CMS with revision history, editorial workflow, Google SERP preview, auto-301 redirects on slug change, and AI Writing Assistant
  - SEO Health Audit, Bulk Metadata Editor, Redirect Manager, Sitemap Manager, Services/Markets/Work Managers, and Website Settings.

## Local Development

```bash
npm install
cp .env.example .env
npx prisma db push
npm run db:seed
npm run dev
```

Default seeded dev admin login at `/admin/login`:
- **Email**: `admin@connectkar.com`
- **Password**: `ConnectKar@2026` *(change immediately in production)*

## Production Deployment on Vercel + PostgreSQL

Because ConnectKar includes server-side APIs, CRM database persistence, and RBAC authentication, deploy on **Vercel** (not static GitHub Pages):

1. Switch Prisma to PostgreSQL:
   ```bash
   cp prisma/schema.postgresql.prisma prisma/schema.prisma
   ```
2. Import `growthlavya-code/connectkar-website` in [Vercel](https://vercel.com/new/import?s=https://github.com/growthlavya-code/connectkar-website) and attach a PostgreSQL database (Neon, Supabase, or Vercel Postgres).
3. Add environment variables in Vercel Project Settings:
   - `DATABASE_URL`
   - `NEXT_PUBLIC_SITE_URL` (e.g. `https://connectkar.com`)
   - `AUTH_SECRET` (32+ random characters)
4. Run initial schema push & seed against production DB:
   ```bash
   npx prisma db push && npm run db:seed
   ```
