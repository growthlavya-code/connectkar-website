import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Upgrading ConnectKar to AI-Led Marketing Agency priority & adding 12 new services...");

  // 1. Update SiteSettings to AI-Led Marketing Agency priority
  await prisma.siteSettings.update({
    where: { id: "default" },
    data: {
      tagline: "AI-Led Strategy. Creativity. Growth. Connected.",
      positioning:
        "India's AI-led marketing, creative, and growth agency—connecting brands with the right people through human strategy, AI systems, and measurable outcomes.",
      heroHeadline: "AI-Led Strategy. Creativity. Growth. Connected.",
      heroSubheadline:
        "India's AI-led marketing and lead generation agency combining human strategy, AI search optimization (GEO/AEO), governed AI agents, and performance creative to grow businesses across India and global markets.",
      primaryColor: "#090B0E",
      accentColor: "#ADFF1C",
    },
  });

  // 2. Re-order & expand Service Categories so AI-Led Marketing & Lead Gen come FIRST
  const categories = [
    {
      slug: "ai-marketing-and-lead-gen",
      name: "AI Marketing & Lead Generation",
      pillar: "AI_MARKETING",
      description:
        "AI-led marketing strategy, predictive audience segmentation, B2B lead generation engines, and competitor intelligence.",
      sortOrder: 1,
    },
    {
      slug: "ai-marketing-and-automation",
      name: "AI Agents & Business Automation",
      pillar: "AI_AUTOMATION",
      description:
        "Custom AI agents, WhatsApp AI chatbots, CRM workflow automation, RAG assistants, and automated reporting with human oversight.",
      sortOrder: 2,
    },
    {
      slug: "search-and-ai-discoverability",
      name: "AI Search (GEO/AEO) & Technical SEO",
      pillar: "AI_SEARCH",
      description:
        "Generative Engine Optimization (GEO), Answer Engine Optimization (AEO), Entity SEO, and Technical/Local Search architecture.",
      sortOrder: 3,
    },
    {
      slug: "performance-and-growth",
      name: "AI-Powered Performance & Revenue",
      pillar: "PERFORMANCE",
      description:
        "AI-assisted Google & Meta paid acquisition, CRO landing systems, ABM demand generation, and privacy-first attribution.",
      sortOrder: 4,
    },
    {
      slug: "creative-and-ai-production",
      name: "AI Creative Studio & Social Growth",
      pillar: "AI_CREATIVE",
      description:
        "Art-directed AI advertising visuals, multilingual video localization, founder-led LinkedIn, and creator ecosystems.",
      sortOrder: 5,
    },
    {
      slug: "strategy-and-brand",
      name: "Brand Strategy & India Market Entry",
      pillar: "CORE",
      description:
        "Commercial positioning, visual identity craft, executive PR, and India market-entry localization for foreign brands.",
      sortOrder: 6,
    },
    {
      slug: "web-and-martech",
      name: "AI-Enabled Web, Commerce & Martech",
      pillar: "MARTECH",
      description:
        "Conversion-engineered Next.js platforms, Shopify & retail media growth, WhatsApp lifecycle retention, and outsourced global pods.",
      sortOrder: 7,
    },
  ];

  const catIdBySlug = new Map<string, string>();
  for (const c of categories) {
    const rec = await prisma.serviceCategory.upsert({
      where: { slug: c.slug },
      update: {
        name: c.name,
        pillar: c.pillar,
        description: c.description,
        sortOrder: c.sortOrder,
        active: true,
      },
      create: c,
    });
    catIdBySlug.set(c.slug, rec.id);
  }

  // Move existing ai-marketing-strategy into the #1 AI Marketing & Lead Generation pillar
  await prisma.service.updateMany({
    where: { slug: "ai-marketing-strategy" },
    data: {
      categoryId: catIdBySlug.get("ai-marketing-and-lead-gen")!,
      sortOrder: 1,
      featured: true,
    },
  });

  // Prioritize sort orders of flagship existing AI services
  const priorityUpdates: Array<{ slug: string; sortOrder: number; featured: boolean }> = [
    { slug: "ai-search-optimization", sortOrder: 3, featured: true },
    { slug: "ai-agents-automation", sortOrder: 4, featured: true },
    { slug: "performance-marketing", sortOrder: 6, featured: true },
    { slug: "digital-marketing", sortOrder: 9, featured: true },
    { slug: "search-engine-optimization", sortOrder: 10, featured: true },
    { slug: "website-design-nextjs", sortOrder: 11, featured: true },
    { slug: "india-market-entry-marketing", sortOrder: 12, featured: true },
    { slug: "ai-creative-production", sortOrder: 13, featured: false },
    { slug: "brand-strategy", sortOrder: 14, featured: false },
    { slug: "marketing-strategy", sortOrder: 15, featured: false },
    { slug: "social-media-marketing", sortOrder: 16, featured: false },
  ];
  for (const u of priorityUpdates) {
    await prisma.service.updateMany({
      where: { slug: u.slug },
      data: { sortOrder: u.sortOrder, featured: u.featured },
    });
  }

  // 3. Add 12 New High-Intent AI-Led & Growth Service Pages (Total = 24 Services)
  const newServices = [
    {
      slug: "ai-lead-generation",
      title: "AI-Powered B2B & Enterprise Lead Generation",
      shortTitle: "AI Lead Generation",
      categorySlug: "ai-marketing-and-lead-gen",
      capabilityStatus: "CONFIRMED",
      featured: true,
      sortOrder: 2,
      summary:
        "Intent-driven lead acquisition combining AI audience intelligence, conversion landing systems, and automated multi-channel qualification.",
      heroIntro:
        "High-intent pipeline does not come from cold spam lists. ConnectKar designs AI-assisted demand capture funnels, predictive ICP targeting, and instant WhatsApp/CRM qualification workflows that deliver sales-ready enquiries.",
      primaryKeyword: "AI lead generation agency India",
      seoTitle: "AI-Powered Lead Generation Agency India | ConnectKar",
      metaDescription:
        "Generate qualified B2B and enterprise leads with ConnectKar's AI-led acquisition funnels, intent targeting, CRO landing pages, and CRM qualification.",
      problems: [
        "Sales teams spending hours chasing unqualified, low-intent form submissions.",
        "Slow enquiry response times losing hot prospects to faster competitors.",
        "Disconnected paid search, LinkedIn, and CRM funnels with no clear cost-per-SQL.",
      ],
      deliverables: [
        "ICP intent mapping & AI-assisted audience segmentation architecture",
        "High-converting Next.js lead capture landing pages with UTM & source tracking",
        "Automated lead scoring, duplicate prevention & CRM pipeline routing",
        "Weekly SQL quality reporting tied directly to acquisition channels",
      ],
      process: [
        "Sales funnel & ideal customer diagnostic",
        "Intent channel & messaging architecture",
        "Landing page + CRM qualification launch",
        "Bi-weekly conversion & lead-quality optimization",
      ],
      differentiators: [
        "Optimizes ad algorithms and funnels on CRM-qualified opportunities rather than raw click volume.",
        "Built strictly on consent-based capture—zero unauthorized scraping or spam outreach.",
      ],
      industries: ["B2B & SaaS", "Real Estate", "FinTech", "Education", "Enterprise Services"],
      relatedSlugs: ["ai-marketing-strategy", "whatsapp-ai-chatbots", "performance-marketing"],
      faqs: [
        {
          question: "How does AI improve lead generation quality without spamming prospects?",
          answer:
            "AI accelerates intent research, landing page personalization, ad creative testing, and instant inbound enquiry triage—so genuine buyers get relevant answers immediately while your sales team receives structured, qualified briefs.",
        },
      ],
    },
    {
      slug: "whatsapp-ai-chatbots",
      title: "WhatsApp AI Chatbots & Conversational Qualification",
      shortTitle: "WhatsApp AI Chatbots",
      categorySlug: "ai-marketing-and-automation",
      capabilityStatus: "CONFIRMED",
      featured: true,
      sortOrder: 5,
      summary:
        "Official WhatsApp Business Platform AI assistants for 24/7 lead qualification, appointment booking, and instant human sales handoff.",
      heroIntro:
        "Across India, UAE, and APAC, buyers prefer messaging over waiting days for email replies. We engineer policy-compliant WhatsApp Business AI assistants grounded in your approved offerings with seamless CRM sync and human takeover.",
      primaryKeyword: "WhatsApp AI chatbot development India",
      seoTitle: "WhatsApp AI Chatbot Development India | ConnectKar",
      metaDescription:
        "Build authorized WhatsApp Business AI chatbots for lead qualification, appointment booking, and CRM automation with ConnectKar.",
      problems: [
        "High-intent mobile leads dropping off when forced through slow email forms.",
        "Support and pre-sales teams answering identical qualification questions manually.",
        "Unstructured WhatsApp chats never logged into the central company CRM.",
      ],
      deliverables: [
        "Official WhatsApp Business Platform API integration & consent opt-in flows",
        "Knowledge-grounded AI qualification assistant with strict refusal boundaries",
        "Automated meeting booking & real-time CRM lead creation",
        "Human-agent escalation dashboard, logging & opt-out governance",
      ],
      process: [
        "Conversation flow & guardrail specification",
        "Authorized WhatsApp API & CRM integration",
        "Adversarial QA & accuracy testing",
        "Production launch & response-rate monitoring",
      ],
      differentiators: [
        "Uses only official WhatsApp Business APIs and explicit user opt-in templates.",
        "Never fabricates commercial quotes—routes complex negotiations directly to human staff.",
      ],
      industries: ["Real Estate", "Healthcare", "Education", "D2C & Retail", "B2B Services"],
      relatedSlugs: ["ai-agents-automation", "ai-lead-generation", "crm-marketing-automation"],
      faqs: [
        {
          question: "Do WhatsApp AI chatbots require WhatsApp Business Platform approval?",
          answer:
            "Yes. We configure flows strictly through authorized Meta WhatsApp Business APIs with approved message templates and clear opt-out controls.",
        },
      ],
    },
    {
      slug: "crm-marketing-automation",
      title: "CRM Automation, Sales Workflows & AI Reporting",
      shortTitle: "CRM & Sales Automation",
      categorySlug: "ai-marketing-and-automation",
      capabilityStatus: "CONFIRMED",
      featured: false,
      sortOrder: 7,
      summary:
        "End-to-end CRM pipeline architecture, automated lead routing, follow-up alerts, and executive revenue dashboards across HubSpot, Zoho, n8n, Make, or custom builds.",
      heroIntro:
        "Marketing ROI breaks down when leads sit untouched in spreadsheets. We connect your website forms, ad platforms, WhatsApp flows, and sales CRM into one reliable automation backbone.",
      primaryKeyword: "AI marketing automation services India",
      seoTitle: "CRM & AI Marketing Automation Services India | ConnectKar",
      metaDescription:
        "Automate lead capture, sales follow-ups, HubSpot/Zoho/n8n workflows, and live marketing dashboards with ConnectKar.",
      problems: [
        "Manual copy-pasting of enquiries between website forms, email, and sales trackers.",
        "Missed proposal follow-ups and zero visibility into pipeline conversion rates.",
        "Fragmented marketing dashboards reporting clicks without revenue context.",
      ],
      deliverables: [
        "CRM pipeline architecture & custom stage workflows (HubSpot, Zoho, or Next.js/Postgres CRM)",
        "Automated lead assignment, duplicate matching & follow-up reminder rules",
        "n8n / Make webhook integrations connecting forms, Slack/Email & reporting",
        "Live executive dashboards built strictly from real database records",
      ],
      process: [
        "RevOps & stack diagnostic",
        "Data schema & consent rule mapping",
        "Workflow engineering & error-handling QA",
        "Team training & monitoring handover",
      ],
      differentiators: [
        "Every workflow includes audit logs, error retries, and human approval on external customer sends.",
      ],
      industries: ["B2B & SaaS", "Agency Partners", "Real Estate", "Education", "Professional Services"],
      relatedSlugs: ["ai-agents-automation", "whatsapp-ai-chatbots", "marketing-measurement-attribution"],
      faqs: [
        {
          question: "Can you automate our existing HubSpot or Zoho CRM instead of replacing it?",
          answer:
            "Yes. We integrate directly with authorized HubSpot, Zoho, or custom PostgreSQL CRMs depending on your existing team workflow.",
        },
      ],
    },
    {
      slug: "ai-market-research-intelligence",
      title: "AI Market Research, Competitor & Customer Intelligence",
      shortTitle: "AI Market Intelligence",
      categorySlug: "ai-marketing-and-lead-gen",
      capabilityStatus: "CONFIRMED",
      featured: false,
      sortOrder: 8,
      summary:
        "AI-accelerated synthesis of search demand, buyer objections, competitor positioning, and AI Share of Voice—validated by human strategists.",
      heroIntro:
        "Make product, pricing, and channel decisions from structured market evidence rather than guesswork. Our strategists pair AI research pipelines with manual verification to map real customer demand across India and international markets.",
      primaryKeyword: "AI market research agency India",
      seoTitle: "AI Market Research & Competitor Intelligence | ConnectKar",
      metaDescription:
        "Uncover buyer intent, competitor gaps, and AI search share of voice with ConnectKar's analyst-verified AI market research.",
      problems: [
        "Launching campaigns without clear evidence of buyer objections or competitor positioning.",
        "Blind spots on how AI search platforms describe your category and rivals.",
      ],
      deliverables: [
        "Category demand, search-intent & competitor positioning dossier",
        "AI Share of Voice & brand perception diagnostic across major AI assistants",
        "Customer voice synthesis from public reviews, forums & sales transcripts",
        "Actionable messaging & offer recommendations",
      ],
      process: [
        "Research scope & competitor lock",
        "Multi-source data collection & AI synthesis",
        "Human strategist verification & insight scoring",
        "Executive briefing & roadmap workshop",
      ],
      differentiators: [
        "Zero unverified AI hallucinations: every insight is human-verified and sourced transparently.",
      ],
      industries: ["B2B & SaaS", "D2C & Consumer", "FinTech", "International Brands Entering India"],
      relatedSlugs: ["ai-marketing-strategy", "ai-search-optimization", "india-market-entry-marketing"],
      faqs: [],
    },
    {
      slug: "ai-video-localization",
      title: "Multilingual AI Video Localization & Content Repurposing",
      shortTitle: "AI Video & Localization",
      categorySlug: "creative-and-ai-production",
      capabilityStatus: "PILOT",
      featured: false,
      sortOrder: 17,
      summary:
        "Adapt commercial films, founder explainers, and performance video creatives across Indian regional and global languages with rights clearance and human QA.",
      heroIntro:
        "Scale one high-craft hero shoot into multi-market social cuts, regional language variations, and ad hooks—while maintaining strict likeness permissions, cultural accuracy, and transparent synthetic disclosure.",
      primaryKeyword: "AI video localization services India",
      seoTitle: "Multilingual AI Video Localization & Dubbing | ConnectKar",
      metaDescription:
        "Localize brand films, product explainers, and short-form ad creatives across Indian and global languages with ConnectKar's managed AI studio.",
      problems: [
        "Prohibitive reshoot costs preventing regional language campaigns across India or overseas.",
        "Long-form founder videos and webinars sitting unused instead of feeding social & ad channels.",
      ],
      deliverables: [
        "Rights-cleared voiceover & multilingual video dubbing workflows",
        "Multi-aspect ad cutdowns (9:16 Reels/Shorts, 1:1, 16:9 YouTube)",
        "Editorial subtitle, caption & script adaptation reviewed by native speakers",
        "Synthetic media disclosure & brand consistency sign-off",
      ],
      process: [
        "Master asset & likeness-rights clearance",
        "Script localization & cultural review",
        "AI-assisted dubbing, editing & motion polish",
        "Human creative QA & channel delivery",
      ],
      differentiators: [
        "Explicitly managed Pilot Studio workflow requiring written rights authorization for every voice and likeness.",
      ],
      industries: ["D2C & E-Commerce", "EdTech", "SaaS", "Global Brands Entering India"],
      relatedSlugs: ["ai-creative-production", "social-media-marketing", "india-market-entry-marketing"],
      faqs: [],
    },
    {
      slug: "conversion-rate-optimization",
      title: "Conversion Rate Optimization (CRO) & Landing Page Systems",
      shortTitle: "CRO & Landing Pages",
      categorySlug: "performance-and-growth",
      capabilityStatus: "CONFIRMED",
      featured: false,
      sortOrder: 18,
      summary:
        "Turn existing organic and paid traffic into more qualified enquiries through UX diagnostics, copy clarity, fast Next.js landing pages, and structured split tests.",
      heroIntro:
        "Before increasing ad spend, fix the leaks in your conversion journey. We combine session diagnostics, messaging clarity, and clean front-end engineering to lift form completion and consultation bookings.",
      primaryKeyword: "conversion rate optimization agency India",
      seoTitle: "Conversion Rate Optimization (CRO) Agency India | ConnectKar",
      metaDescription:
        "Improve website enquiry rates and paid-media ROI with ConnectKar's UX diagnostics, landing page systems, and structured CRO experiments.",
      problems: [
        "Healthy search and ad traffic failing to convert into consultations or demos.",
        "Slow, cluttered mobile pages creating friction on enquiry forms.",
      ],
      deliverables: [
        "Heuristic, analytics & Clarity heatmap friction diagnostic",
        "Message-matched landing page wireframes, copy & Next.js builds",
        "Form friction reduction, trust architecture & CTA testing roadmap",
        "Experiment readout separating statistically valid lifts from noise",
      ],
      process: [
        "Funnel & behavior audit",
        "Prioritized hypothesis backlog",
        "Design & engineering rollout",
        "Experiment measurement & iteration",
      ],
      differentiators: [
        "Combined UX strategists and Next.js engineers ship real speed and UX fixes—not just PDF markups.",
      ],
      industries: ["B2B & SaaS", "D2C & E-Commerce", "FinTech", "Education"],
      relatedSlugs: ["performance-marketing", "website-design-nextjs", "ai-lead-generation"],
      faqs: [],
    },
    {
      slug: "account-based-marketing",
      title: "Account-Based Marketing (ABM) & B2B Demand Generation",
      shortTitle: "ABM & B2B Demand Gen",
      categorySlug: "performance-and-growth",
      capabilityStatus: "CONFIRMED",
      featured: false,
      sortOrder: 19,
      summary:
        "Orchestrated enterprise acquisition targeting named accounts across LinkedIn, founder thought leadership, tailored landing experiences, and CRM sales alignment.",
      heroIntro:
        "High-value B2B deals involve multi-stakeholder buying committees. We align marketing and sales around target account lists with tailored messaging, executive content, and full-funnel attribution.",
      primaryKeyword: "B2B marketing agency India",
      seoTitle: "B2B Demand Generation & ABM Agency India | ConnectKar",
      metaDescription:
        "Reach enterprise buying committees in India, US, UK, and APAC with ConnectKar's Account-Based Marketing and B2B demand generation.",
      problems: [
        "Generic lead campaigns attracting SMB noise instead of enterprise decision-makers.",
        "Long sales cycles stalling without credible mid-funnel proof and executive visibility.",
      ],
      deliverables: [
        "Target account tiering & buying-committee messaging playbooks",
        "LinkedIn precision targeting & executive thought-leadership cadence",
        "Account-aligned landing experiences & sales enablement assets",
        "CRM opportunity-stage attribution & pipeline velocity tracking",
      ],
      process: [
        "Sales & target-account alignment",
        "Value narrative & asset build",
        "Multi-touch LinkedIn + search execution",
        "Pipeline review & account expansion",
      ],
      differentiators: [
        "Built for Indian SaaS and enterprise firms selling domestically and into US/UK/UAE markets.",
      ],
      industries: ["B2B & SaaS", "Enterprise IT", "FinTech", "Manufacturing & Industrial"],
      relatedSlugs: ["ai-lead-generation", "marketing-strategy", "social-media-marketing"],
      faqs: [],
    },
    {
      slug: "ecommerce-shopify-growth",
      title: "E-Commerce, Shopify & Retail Media Growth Marketing",
      shortTitle: "E-Commerce & Shopify",
      categorySlug: "web-and-martech",
      capabilityStatus: "CONFIRMED",
      featured: false,
      sortOrder: 20,
      summary:
        "High-speed Shopify and headless storefronts paired with product feed optimization, Google Shopping, Meta catalog ads, and AI product discovery readiness.",
      heroIntro:
        "Scaling a modern D2C brand requires seamless coordination between storefront UX, product structured data, creative velocity, and profitable unit economics.",
      primaryKeyword: "Shopify development and ecommerce agency India",
      seoTitle: "E-Commerce, Shopify & D2C Growth Agency India | ConnectKar",
      metaDescription:
        "Scale D2C revenue with ConnectKar's Shopify development, product feed SEO, shopping ads, and AI commerce discovery optimization.",
      problems: [
        "Slow storefront themes hurting mobile conversion rates and paid-ad ROAS.",
        "Unoptimized product feeds and missing structured data limiting shopping & AI discovery.",
      ],
      deliverables: [
        "Conversion-focused Shopify or headless Next.js commerce builds",
        "Product schema, feed hygiene & AI product discovery optimization",
        "Google Shopping, Performance Max & Meta catalog creative sprints",
        "Cart recovery & repeat-purchase lifecycle journeys",
      ],
      process: [
        "Storefront & unit-economics audit",
        "UX, feed & tracking modernization",
        "Acquisition & retention sprint rollout",
        "Contribution-margin & cohort optimization",
      ],
      differentiators: [
        "Focuses on blended CAC, contribution margin, and repeat LTV rather than inflated platform ROAS.",
      ],
      industries: ["D2C & E-Commerce", "Fashion & Lifestyle", "Consumer Brands"],
      relatedSlugs: ["performance-marketing", "website-design-nextjs", "customer-lifecycle-whatsapp-marketing"],
      faqs: [],
    },
    {
      slug: "customer-lifecycle-whatsapp-marketing",
      title: "Customer Lifecycle, WhatsApp & Email Retention Marketing",
      shortTitle: "Lifecycle & Retention",
      categorySlug: "web-and-martech",
      capabilityStatus: "CONFIRMED",
      featured: false,
      sortOrder: 21,
      summary:
        "Consent-based onboarding, lead nurturing, cart recovery, and retention journeys across Email and official WhatsApp Business channels.",
      heroIntro:
        "Acquiring a customer is only half the equation. We design permission-first lifecycle sequences that convert warm prospects, lift repeat purchase rates, and strengthen customer lifetime value.",
      primaryKeyword: "WhatsApp and email marketing automation India",
      seoTitle: "Lifecycle, Email & WhatsApp Marketing India | ConnectKar",
      metaDescription:
        "Increase customer retention and lead-to-close velocity with ConnectKar's consent-first email and WhatsApp lifecycle automation.",
      problems: [
        "Leads going cold after initial download or enquiry due to inconsistent follow-up.",
        "Over-reliance on paid acquisition with minimal repeat revenue from existing buyers.",
      ],
      deliverables: [
        "Customer journey mapping from first touch through onboarding and renewal",
        "Consent-based email & official WhatsApp nurture flows",
        "Cart recovery & reactivation triggers integrated with CRM/storefront",
        "Deliverability, opt-out compliance & cohort retention tracking",
      ],
      process: [
        "Lifecycle drop-off diagnostic",
        "Journey & copy blueprint",
        "Automation build & consent verification",
        "Cohort retention testing",
      ],
      differentiators: [
        "100% consent-based communication respecting opt-outs and brand voice.",
      ],
      industries: ["D2C & E-Commerce", "B2B & SaaS", "Education", "Healthcare"],
      relatedSlugs: ["whatsapp-ai-chatbots", "crm-marketing-automation", "ecommerce-shopify-growth"],
      faqs: [],
    },
    {
      slug: "marketing-measurement-attribution",
      title: "Privacy-First Measurement, Server-Side CAPI & Attribution",
      shortTitle: "Measurement & Attribution",
      categorySlug: "web-and-martech",
      capabilityStatus: "CONFIRMED",
      featured: false,
      sortOrder: 22,
      summary:
        "Clean first-party analytics, server-side GTM, Meta Conversions API, Google Enhanced Conversions, dark-social capture, and CAC/CLV clarity.",
      heroIntro:
        "Ad platforms routinely over-claim credit while browser restrictions break legacy pixels. We engineer privacy-first measurement architectures that give leadership trustworthy numbers for budget allocation.",
      primaryKeyword: "server side tracking and marketing attribution India",
      seoTitle: "Marketing Attribution & Server-Side CAPI India | ConnectKar",
      metaDescription:
        "Implement privacy-first GA4, server-side tracking, Meta CAPI, and CRM revenue attribution with ConnectKar.",
      problems: [
        "Conflicting conversion numbers across GA4, Google Ads, Meta, and your CRM.",
        "Browser ad blockers degrading ad platform optimization signals.",
      ],
      deliverables: [
        "GA4 & Google Tag Manager architecture with clean event taxonomy",
        "Server-side tracking, Meta CAPI & Google Enhanced Conversions setup",
        "Consent management & zero-PII analytics governance",
        "Executive attribution dashboards separating measured data from estimates",
      ],
      process: [
        "Tracking & data-hygiene audit",
        "Measurement plan & consent design",
        "Server-side & CRM event engineering",
        "QA validation & executive dashboard handover",
      ],
      differentiators: [
        "Zero sensitive personal data leaked to ad pixels; crystal-clear distinction between verified CRM revenue and modeled estimates.",
      ],
      industries: ["D2C & E-Commerce", "B2B & SaaS", "FinTech", "Enterprise"],
      relatedSlugs: ["performance-marketing", "crm-marketing-automation", "conversion-rate-optimization"],
      faqs: [],
    },
    {
      slug: "outsourced-ai-marketing-pods",
      title: "Outsourced & White-Label AI Marketing Teams (Global Delivery)",
      shortTitle: "Outsourced AI Teams",
      categorySlug: "web-and-martech",
      capabilityStatus: "CONFIRMED",
      featured: false,
      sortOrder: 23,
      summary:
        "Dedicated India-based pods across SEO/GEO, paid media, Next.js engineering, creative production, and AI automation for US, UK, UAE, and APAC brands and agencies.",
      heroIntro:
        "Scale multidisciplinary execution faster than local hiring allows. ConnectKar embeds senior strategists, technical SEO engineers, and AI automation builders directly into your Slack, Linear, and CRM workflows.",
      primaryKeyword: "outsource AI marketing to India",
      seoTitle: "Outsource AI Marketing & Remote Teams in India | ConnectKar",
      metaDescription:
        "Hire a dedicated India-based AI marketing, SEO/GEO, Next.js, and automation pod for US, UK, UAE, Australia, and Singapore companies.",
      problems: [
        "High local hiring overhead and fragmented freelance reliability.",
        "Agencies needing trusted technical SEO, Next.js, or AI automation delivery capacity.",
      ],
      deliverables: [
        "Dedicated remote specialist pod aligned to your time-zone overlap window",
        "Weekly sprint demos, Loom walkthroughs & transparent workspace tracking",
        "Optional white-label agency delivery under strict NDA",
        "Full client ownership of repositories, documentation & accounts",
      ],
      process: [
        "Role & sprint scope alignment",
        "Workflow, NDA & tool onboarding",
        "Weekly delivery cadence",
        "Monthly performance & capacity review",
      ],
      differentiators: [
        "Senior-led quality control built to US/UK/UAE/APAC editorial and engineering standards.",
      ],
      industries: ["International SaaS", "Global Marketing Agencies", "E-Commerce", "Enterprise"],
      relatedSlugs: ["ai-marketing-strategy", "website-design-nextjs", "ai-agents-automation"],
      faqs: [],
    },
    {
      slug: "corporate-communication-digital-pr",
      title: "Digital PR, Online Reputation & Executive Positioning",
      shortTitle: "Digital PR & Reputation",
      categorySlug: "strategy-and-brand",
      capabilityStatus: "CONFIRMED",
      featured: false,
      sortOrder: 24,
      summary:
        "Build credible brand authority, earned media mentions, founder thought leadership, and clean search reputation signals that strengthen both human trust and AI entity authority.",
      heroIntro:
        "What buyers and AI engines find when they research your brand determines deal velocity. We craft authentic executive narratives, earned digital PR campaigns, and structured reputation stewardship.",
      primaryKeyword: "digital PR and reputation management India",
      seoTitle: "Digital PR & Reputation Management Agency India | ConnectKar",
      metaDescription:
        "Strengthen brand trust, executive LinkedIn authority, and AI entity credibility with ConnectKar's Digital PR and reputation services.",
      problems: [
        "Minimal authoritative third-party mentions limiting both enterprise trust and AI search citations.",
        "Founders and leadership teams invisible in category conversations.",
      ],
      deliverables: [
        "Executive positioning & founder-led LinkedIn editorial systems",
        "Digital PR story angles, original research assets & editorial outreach",
        "Brand mention & search-reputation monitoring workflows",
        "Crisis communication readiness & review response playbooks",
      ],
      process: [
        "Brand sentiment & entity visibility audit",
        "Editorial & narrative calendar",
        "Authentic outreach & leadership publishing",
        "Ongoing mention & share-of-voice review",
      ],
      differentiators: [
        "Strictly authentic editorial credibility—never fake reviews, paid fluff, or synthetic engagement.",
      ],
      industries: ["Enterprise", "FinTech", "Healthcare", "B2B & SaaS", "Founders & CXOs"],
      relatedSlugs: ["brand-strategy", "ai-search-optimization", "social-media-marketing"],
      faqs: [],
    },
  ];

  for (const s of newServices) {
    const categoryId = catIdBySlug.get(s.categorySlug)!;
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: {
        title: s.title,
        shortTitle: s.shortTitle,
        categoryId,
        capabilityStatus: s.capabilityStatus,
        summary: s.summary,
        heroIntro: s.heroIntro,
        problemsJson: JSON.stringify(s.problems),
        deliverablesJson: JSON.stringify(s.deliverables),
        processJson: JSON.stringify(s.process),
        differentiatorsJson: JSON.stringify(s.differentiators),
        industriesJson: JSON.stringify(s.industries),
        faqsJson: JSON.stringify(s.faqs),
        relatedSlugsJson: JSON.stringify(s.relatedSlugs),
        featured: s.featured,
        published: true,
        seoTitle: s.seoTitle,
        metaDescription: s.metaDescription,
        primaryKeyword: s.primaryKeyword,
        sortOrder: s.sortOrder,
      },
      create: {
        slug: s.slug,
        title: s.title,
        shortTitle: s.shortTitle,
        categoryId,
        capabilityStatus: s.capabilityStatus,
        summary: s.summary,
        heroIntro: s.heroIntro,
        problemsJson: JSON.stringify(s.problems),
        deliverablesJson: JSON.stringify(s.deliverables),
        processJson: JSON.stringify(s.process),
        differentiatorsJson: JSON.stringify(s.differentiators),
        industriesJson: JSON.stringify(s.industries),
        faqsJson: JSON.stringify(s.faqs),
        relatedSlugsJson: JSON.stringify(s.relatedSlugs),
        featured: s.featured,
        published: true,
        seoTitle: s.seoTitle,
        metaDescription: s.metaDescription,
        primaryKeyword: s.primaryKeyword,
        sortOrder: s.sortOrder,
      },
    });
  }

  // 4. Add Budget Rules for new flagship AI services
  const extraBudgetRules = [
    {
      serviceSlug: "ai-lead-generation",
      serviceName: "AI-Powered B2B Lead Generation",
      category: "AI Marketing",
      minMonthlyInr: 90000,
      maxMonthlyInr: 220000,
      minMonthlyUsd: 1500,
      maxMonthlyUsd: 3800,
      description: "Intent funnels, CRO landing pages, paid/organic capture & CRM qualification.",
      sortOrder: 0,
    },
    {
      serviceSlug: "whatsapp-ai-chatbots",
      serviceName: "WhatsApp AI Chatbots & Qualification",
      category: "AI Automation",
      minMonthlyInr: 65000,
      maxMonthlyInr: 175000,
      minMonthlyUsd: 1100,
      maxMonthlyUsd: 3000,
      description: "Authorized WhatsApp Business API AI flows, appointment booking & CRM sync.",
      sortOrder: 2,
    },
    {
      serviceSlug: "conversion-rate-optimization",
      serviceName: "Conversion Rate Optimization (CRO)",
      category: "Performance",
      minMonthlyInr: 65000,
      maxMonthlyInr: 165000,
      minMonthlyUsd: 1200,
      maxMonthlyUsd: 2900,
      description: "UX diagnostics, high-speed Next.js landing pages & split testing.",
      sortOrder: 9,
    },
    {
      serviceSlug: "ecommerce-shopify-growth",
      serviceName: "E-Commerce & Shopify Growth",
      category: "Commerce",
      minMonthlyInr: 85000,
      maxMonthlyInr: 240000,
      minMonthlyUsd: 1500,
      maxMonthlyUsd: 4200,
      description: "Shopify UX, product feed SEO, shopping ads & retention flows.",
      sortOrder: 10,
    },
  ];

  for (const r of extraBudgetRules) {
    await prisma.budgetRule.upsert({
      where: { serviceSlug: r.serviceSlug },
      update: {},
      create: r,
    });
  }

  // 5. Add AI-Led Agency Keyword Clusters
  const aiClusters = [
    {
      name: "AI Marketing & Lead Gen Agency India",
      market: "AI_SERVICES",
      intent: "COMMERCIAL",
      targetUrl: "/services/ai-lead-generation",
      primaryKeyword: "AI marketing agency India",
      keywordsJson: JSON.stringify([
        "AI digital marketing company India",
        "AI lead generation agency India",
        "generative AI marketing agency India",
        "AI marketing automation services India",
      ]),
      validationStatus: "SEED_UNVALIDATED",
      notes: "Priority AI-led agency positioning cluster. Validate search volumes in Google Keyword Planner.",
    },
    {
      name: "WhatsApp AI Chatbots & AI Agents India",
      market: "AI_SERVICES",
      intent: "TRANSACTIONAL",
      targetUrl: "/services/whatsapp-ai-chatbots",
      primaryKeyword: "WhatsApp AI chatbot development India",
      keywordsJson: JSON.stringify([
        "AI agent development company India",
        "AI chatbot development company India",
        "AI automation agency Bangalore",
        "AI chatbot development Chennai",
      ]),
      validationStatus: "SEED_UNVALIDATED",
    },
  ];

  for (const cl of aiClusters) {
    const exists = await prisma.seoKeywordCluster.findFirst({ where: { name: cl.name } });
    if (!exists) {
      await prisma.seoKeywordCluster.create({ data: cl });
    }
  }

  const totalServices = await prisma.service.count({ where: { published: true } });
  const totalCats = await prisma.serviceCategory.count({ where: { active: true } });
  console.log(`Upgrade complete! Active categories: ${totalCats}, Published services: ${totalServices}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
