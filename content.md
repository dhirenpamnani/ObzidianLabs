# Obzidian Labs — Brand & Website Content (v2: synced with the live site)

> Section 2 matches the copy currently on the website. Unused drafts and alternates are kept in 2g.
> Brand idea: **obsidian is volcanic glass, formed under heat and pressure, and cut into the sharpest edges in nature.** We take the raw power of AI and shape it into tools that are precise, practical, and built to last. Keep this idea in the copy: *forged, sharp, precise, built for real work.*

---

## 0. Brand Foundations (internal: tone guide, not for the site)

**Positioning statement**
Obzidian Labs is an AI engineering studio that helps businesses turn AI from a chat window into working systems: integrations, automated workflows, custom software and immersive web experiences.

**Who we serve first**
Teams and founders who already pay for Claude (or other AI tools) and get only a fraction of the value: they chat with it, but they haven't connected it to their data, their dashboards or their daily routines.

**Voice**
- Clear before clever. No buzzword soup ("synergy", "revolutionize", "unlock the power of").
- Confident and specific. Say what we build and what it saves.
- Practical. Every claim should point to an outcome: hours saved, steps removed, decisions made faster.

**Three brand pillars**
1. **Practical AI.** We put AI where the work happens, not in a demo.
2. **Engineered, not improvised.** Real software practices behind every automation.
3. **Built to impress.** From internal dashboards to 3D websites, the finish matters.

---

## 1. LinkedIn

### 1a. LinkedIn Poster / Banner Tagline (short, large text)

**Final ✅**
> **Forging AI into everyday work.**

Banner sub-line (small text under the tagline):
> AI Integrations · Automated Workflows · Custom Software · 3D Web Experiences

---

### 1b. LinkedIn Headline / Tagline (the one-liner under the company name, ≤120 chars)

**Final ✅**
> AI engineering studio: Claude integrations, workflow automation, custom software and interactive 3D websites.

---

### 1c. LinkedIn "About" Description (long form)

> **Obzidian Labs is an AI engineering studio that helps businesses put AI to work.**
>
> Most teams already have access to powerful AI. Few have connected it to their data, their tools and their daily routines. That gap is where we work.
>
> **What we do**
> - **Claude & AI integrations:** connect Claude to your documents, data and tools so answers come with your business context.
> - **Automated workflows:** turn repetitive tasks such as reports, summaries, follow-ups and data entry into workflows that run on their own.
> - **Live dashboards & artifacts:** build interactive dashboards and internal tools your team uses every day.
> - **Custom software:** desktop and web applications built around how your business actually runs.
> - **Interactive 3D websites:** immersive web experiences that make your brand hard to forget.
>
> **Coming soon: Devora**, our all-in-one desktop toolkit for developers, built to remove the friction between writing code and shipping it.
>
> Already on a Claude plan? Let's make every seat count. Send us a message for a free AI usage audit.

---

## 2. Website Content (live on the site)

> This section mirrors the copy currently on the site, top to bottom. Source files are noted per section; edit both together.

### 2a. Page Title & Sharing (SEO)

*Source: `index.html`*

- Browser tab / share title: **Obzidian Labs: Forging AI into everyday work**
- Meta & social description: *AI engineering studio: Claude integrations, workflow automation, custom software and interactive 3D websites.*

---

### 2b. Navigation

*Source: `src/lib/nav.ts`, `src/components/Navbar.tsx`*

- Logo: **Obzidian LABS** (links back to the top)
- Links: **Services** · **Why us**
- Button: **Contact us**

---

### 2c. Hero

*Source: `src/components/Hero.tsx`*

Pill badge:
> AI ENGINEERING STUDIO

Title:
> # Obzidian Labs

Tagline:
> ## Forging AI into everyday work.

Sub-line:
> AI engineering studio: Claude integrations, workflow automation, custom software and interactive 3D websites.

Service chips:
> AI Integrations · Automated Workflows · Custom Software · 3D Web Experiences

Buttons:
- Primary: **Book a free AI consult →**
- Secondary: **See what we build**

---

### 2d. Services (4 cards)

*Source: `src/components/Services.tsx`, `src/components/ui/service-card.tsx`*

Section label: **WHAT WE DO**
Section heading: **Four ways we put AI to work for you**
Section intro: *Whether you're getting started with AI or scaling what you've built, we design, build and ship the systems behind it.*

Each card shows its number (01 / 04), title, a tech line, and an **OVERVIEW**. On hover (always shown on touch screens) an action row slides up: **Free** · *first consult* · **Let's talk →**

---

**01. AI Integrations & Claude Setup**
*Claude · Projects · MCP connectors*
Connect Claude and other AI models to your data, documents and tools. We configure projects, connectors, and custom integrations to maximize your AI subscription's output and token efficiency.

---

**02. Workflow Automation**
*n8n · Zapier · Make · APIs*
Reports, inbox triage, follow-ups, data entry: we turn repetitive tasks into automated workflows. Your team spends less time on busywork and more time on decisions.

---

**03. Custom Software & Dashboards**
*Dashboards · Internal tools · Web & desktop*
Live dashboards, internal tools and desktop or web apps built around how you actually work. Software that fits your process, not the other way around.

---

**04. Interactive 3D Websites**
*Three.js · React Three Fiber · GSAP*
Immersive, high-performance 3D web experiences that make your brand impossible to scroll past. Fast to launch and built to convert.

---

### 2e. Why Us: The Obzidian Edge (animated background section)

*Source: `src/components/WhyUs.tsx`*

Section label: **THE OBZIDIAN EDGE**

> ## Behind every solution we build is a focus on solving real business problems
>
> Most businesses use AI the way they'd use a search bar: one question at a time. We take it further. Obzidian Labs connects AI to the systems you already run, automates the tasks that eat your week, and builds dashboards that turn your data into decisions. You get less busywork, faster answers and a team that spends its time on what matters.

Stat row:
- **Free**: AI consultation to start
- **Problem first**: then the right tool for the job
- **Built to last**: reliable systems designs

Button: **Get your free AI consult →**

---

### 2f. Contact & Footer

*Source: `src/components/Contact.tsx`*

Section label: **CONTACT**

> ## Let's build something reliable.
> Got a software problem, an underused AI subscription, an idea that needs building, or a system that needs improving? Let's talk.

- Email button: **ObzidianLabs@gmail.com** (opens an email with the subject "Free AI consultation")
- Phone: **+91 81045 06566**
- Visual: the interactive 3D chip logo (slow auto-rotation, drag to rotate, no text)

Footer:
- Logo: **Obzidian LABS**
- Tagline: *Forging AI into everyday work.*
- Links: **Services** · **Why us** · **Home**
- © {current year} Obzidian Labs

---

### 2g. Not on the site (drafts kept for later)

Earlier drafts that the live site doesn't use. Keep them here or delete them.

**Hero headline alternates**
- AI that does the work. *(sub-line: We connect AI to your business, automate the busywork, and build the software and experiences that set you apart.)*
- Forged for the age of AI.
- Sharper systems. Smarter business.
- From prompt to production.
- Put your AI to work.

**Why Us alternate (shorter)**
> ## From chat window to working system.
> We turn AI from something your team *talks to* into something that *works for* them: connected to your data, running your workflows and reporting back through live dashboards. Practical, secure and built around your business.

Placeholder stat: **10+ hrs** saved per person, per week *(use only with real numbers)*

**Devora card (optional 5th card / banner under the services grid)**
> **Devora: coming soon.** An all-in-one desktop toolkit for developers. Fewer tabs, fewer tools, faster shipping. **[Join the waitlist →]**

**Expertise / Tech Stack section**

Section label: **EXPERTISE**
Section heading: **The stack behind the work**
Section intro: *We pick proven tools and connect them well.*

- **AI & LLMs:** Claude (Anthropic) · Claude Artifacts · Claude Projects · Model Context Protocol (MCP) · Claude Code · OpenAI · Prompt Engineering · RAG
- **Automation & Integrations:** n8n · Zapier · Make · REST & GraphQL APIs · Webhooks · Google Workspace · Microsoft 365 · Slack
- **Frontend & 3D:** React · TypeScript · Next.js · Vite · Tailwind CSS · Three.js · React Three Fiber · Framer Motion · GSAP
- **Backend & Data:** Node.js · Python · .NET / C# · PostgreSQL · Supabase · Firebase · Vector Databases
- **Desktop & Cloud:** Electron · Tauri · WPF · Docker · AWS · Azure · Vercel · GitHub Actions

> ✏️ Review: remove anything you don't want to be hired for yet. Keep the list honest, because clients will ask about it.

---

## 3. Launch Post Ideas (Claude-first strategy)

Content hooks for your first LinkedIn posts, aligned with your go-to-market:

1. **"You're paying for Claude. Are you using 10% of it?"** Show 3 features most teams never touch: Projects, Artifacts, connectors.
2. **"I built a live sales dashboard inside Claude in 20 minutes."** A short screen recording of an artifact.
3. **"5 tasks your team should never do manually again."** Automation examples using Claude + n8n.
4. **"Before / after: a Monday report workflow."** From 2 hours to a 2-minute review.
5. **"Building Devora in public."** A weekly dev log for the developer audience.

Repeating CTA line for posts:
> *On a Claude plan? DM "AUDIT" and I'll show you 3 ways to get more out of it this week.*
