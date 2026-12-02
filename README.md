<div align="center">

# IP-SAKTI Sahayak

**Source-cited answers on Ayurveda IP and regulation, with the section named.**

[![Next.js](https://img.shields.io/badge/Next.js_16-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Gemini API](https://img.shields.io/badge/Gemini_API-8E75C4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)
[![Status: In development](https://img.shields.io/badge/Status-In_Development-amber?style=for-the-badge)](#roadmap)

</div>

---

**IP-SAKTI Sahayak** is a source-cited legal and regulatory assistant built for Ayurveda practitioners, startups, researchers, and growers working with traditional knowledge. It answers questions in plain language using only official statutory texts and regulatory guidelines, naming the exact section or rule while keeping Indian and International legal frameworks strictly separate.

---

## ⚠️ The Problem

Ayurvedic products and formulations sit at the intersection of several overlapping legal frameworks:
- **Patents & Prior Art:** Patentability exclusions for traditional knowledge under Indian Patents Act Section 3(p).
- **Biodiversity & ABS:** Access and Benefit Sharing (ABS) compliance and State Biodiversity Board approvals under the Biological Diversity Act, 2002.
- **Drug vs. Food Classification:** Boundaries between AYUSH drug licensing (Drugs and Cosmetics Act, 1940 / Rules 1945) and FSSAI Ayush Aahar food regulations.
- **Commercial IP:** Geographical Indications (GI), trade marks, copyright, and industrial designs.

Navigating these rules is difficult for practitioners and small businesses, while classical traditional knowledge remains vulnerable to unauthorized patenting.

---

## 🎯 Our Mission

1. **Plain Answers from Actual Acts:** Provide clear, plain-language answers grounded directly in published Acts, notifications, and rules.
2. **Name the Section:** Back every factual claim with a named statutory provision and a clickable excerpt from the source text.
3. **Keep Jurisdictions Apart:** Isolate Indian domestic law from International frameworks (PCT, EPO, USPTO, Nagoya Protocol).
4. **Clear Refusal When No Source Exists:** State clearly when no indexed source covers a question, instead of guessing.

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    User["User"] --> NextApp["Next.js App (App Router)"]
    NextApp --> Auth["Google Sign-in & Consent Gate"]
    NextApp --> Chat["Ask Sahayak Chat"]
    NextApp --> Classify["Classify My Product"]
    NextApp --> Content["Sources, Saved, Herbs, Registries, IP Basics, History, Requests"]
    NextApp --> Admin["Admin Console (Documents & Escalation Requests)"]

    Admin -->|"Generate Embeddings"| Gemini["Gemini API (Embeddings & Answers)"]
    Admin -->|"Store Chunks & Vectors"| Postgres[("Supabase Postgres with pgvector")]

    Chat -->|"1. Embed Question"| Gemini
    Gemini -->|"2. Vector Search"| Postgres
    Postgres -->|"3. Matching Passages"| NextApp
    NextApp -->|"4. Pass Question & Passages"| Gemini
    Gemini -->|"5. Return Answer with Citations"| NextApp
    NextApp -->|"6. Render Answer & Citation Chips"| User
```

---

## ✨ Key Features

- **Cited Answers with Confidence Labels:** Answers include clickable citation chips that open the exact statutory section and full passage text. Confidence labels (**High**, **Medium**, or **Low**) appear only on answers with at least one verified citation.
- **Dual-Jurisdiction Isolation:** A persistent **India / International** toggle keeps each question and answer strictly within the selected legal corpus.
- **Classify My Product:** A guided decision tree that helps classify a product (e.g., classical vs. proprietary formulation, food, cosmetic, or borderline case) and provides a source-cited statutory explanation.
- **Human-Facilitator Escalation:** Users can submit borderline or complex product questions to a human facilitator and track their status under **My Requests**, while admins review and respond via the admin requests queue.
- **Source Library & Reader:** Browse and read indexed official Acts, gazette notifications, and regulatory rules.
- **Herb Library:** Explore medicinal herbs with classical references and regulatory/ABS details.
- **Registries & IP Basics:** Access an official registries directory alongside plain-language IP guides and a searchable legal glossary.
- **Saved Answers:** Bookmark useful answers with their citations and add personal research notes.
- **History of Ayurveda:** An 8-era illustrated timeline tracing Ayurveda from the Vedic Samhitas to modern traditional knowledge IP protection.
- **Privacy, Terms & Consent Gate:** Public Privacy Policy (`/privacy`) and Terms of Use (`/terms`) pages, plus a one-time acceptance step (`/app/accept`) for signed-in users.
- **Admin Document Library:** Upload official PDFs, run section-aware chunking with a preview-before-saving step, inspect chunks, archive older versions, and soft-delete or restore documents.
- **Tamper-Proof Daily Question Limit:** A server-side database counter (`daily_usage` table and `consume_question` function) limits questions per user per day and resets at midnight India time (IST).
- **Light & Dark Theme & Trash:** Responsive interface across desktop and mobile screens, plus a **Trash** view for recovering soft-deleted chats.

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** [Next.js 16](https://nextjs.org/) (App Router, React Server Components, Server Actions)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) with responsive typography and light/dark theme variables

### Backend & Data
- **Database:** [Supabase](https://supabase.com/) (PostgreSQL with the `pgvector` extension for vector search)
- **Authentication:** Supabase Auth with Google OAuth
- **Access Control:** PostgreSQL Row Level Security (RLS) policies on all tables

### AI & Retrieval
- **Embeddings:** Google Gemini API (`gemini-embedding-001`, 768 dimensions)
- **Answer Generation:** Google Gemini API using `gemini-3.1-flash-lite-preview` as the primary model and `gemini-3-flash-preview` as the automatic fallback model (both configured with minimal thinking for fast, plain-language responses)
- **Guardrails:** Similarity threshold check (`0.55`) and strict grounding to retrieved statutory passages

### Deployment & Tooling
- **Hosting:** [Vercel](https://vercel.com/)
- **Version Control:** [GitHub](https://github.com/)

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18.17+ or v20+)
- [npm](https://www.npmjs.com/)
- A [Supabase](https://supabase.com/) project with Google OAuth enabled
- A [Google Gemini API Key](https://ai.google.dev/)

### Step 1: Clone and Install

```bash
git clone https://github.com/<your-username>/ip-sakti-sahayak.git
cd ip-sakti-sahayak
npm install
```

### Step 2: Configure Environment Variables

Copy `.env.example` to `.env.local` (never commit `.env.local`):

```bash
cp .env.example .env.local
```

Fill in the variables in `.env.local`:

| Variable | Purpose |
| :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL used by browser and server clients. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase public anonymous key for authenticated session access. |
| `GEMINI_API_KEY` | Server-side Google Gemini API key for embeddings and answer generation. |
| `ADMIN_EMAIL` | Email address granted access to the `/admin` console. |
| `DAILY_QUESTION_LIMIT` | Maximum questions allowed per user per day (optional; defaults to `20`). |

### Step 3: Database Setup

> **Note:** SQL schema setup scripts are not yet included in this repository. Every table in your Supabase PostgreSQL database must have **Row Level Security (RLS)** policies enabled and configured appropriately.

Enable the `pgvector` extension in your Supabase SQL Editor:
```sql
create extension if not exists vector;
```

Ensure the following **11 tables** and **2 functions** exist in your Supabase database:

#### Tables
- **`profiles`**: Stores signed-in user profile details and accepted Terms/Privacy version timestamps.
- **`documents`**: Stores metadata, jurisdiction, version, and status (active, archived, deleted) for indexed legal documents.
- **`document_chunks`**: Stores section-split text chunks and 768-dimensional vector embeddings linked to `documents`.
- **`chats`**: Stores user conversation threads, titles, jurisdiction tags, and soft-delete status.
- **`messages`**: Stores user questions and assistant answers along with citations and confidence levels.
- **`saved_answers`**: Stores answers bookmarked by users along with their personal research notes.
- **`daily_usage`**: Tracks each user's daily question count by India Standard Time (`Asia/Kolkata`) date.
- **`classifications`**: Records completed Classify My Product decision-tree pathways and outcomes.
- **`escalation_requests`**: Stores user requests for human-facilitator review and admin responses.
- **`herbs`**: Stores medicinal herb profiles, classical references, and regulatory/ABS information.
- **`glossary_terms`**: Stores IP and regulatory glossary terms and definitions shown in IP Basics.

#### Functions (RPCs)
- **`match_chunks`**: Performs `pgvector` similarity search over `document_chunks` filtered by jurisdiction.
- **`consume_question`**: Atomically checks and increments a user's daily question count in `daily_usage`, returning whether the request is allowed.

### Step 4: Run Locally

Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

```text
ip-sakti-sahayak/
├── public/                     # Static icons, vector graphics, and landing assets
├── src/
│   ├── proxy.ts                # Request proxy handling auth sessions and admin/consent routing
│   ├── app/                    # Next.js App Router pages and server actions
│   │   ├── admin/              # Admin console for document library and management
│   │   │   ├── new/            # PDF upload, section-aware chunking preview, and embedding
│   │   │   └── requests/       # Admin queue for human-facilitator escalation requests
│   │   ├── app/                # Authenticated application workspace
│   │   │   ├── accept/         # One-time Terms of Use and Privacy Policy acceptance page
│   │   │   ├── classify/       # Classify My Product interactive decision tree
│   │   │   ├── herbs/          # Herb Library list and detail pages
│   │   │   ├── history/        # 8-era History of Ayurveda & traditional knowledge IP
│   │   │   ├── ip-basics/      # IP fundamentals & searchable legal glossary
│   │   │   ├── registries/     # Official IP and regulatory registries directory
│   │   │   ├── requests/       # User view for submitted facilitator escalation requests
│   │   │   ├── saved/          # Bookmarked answers and research notes
│   │   │   ├── sources/        # Source Library of official Acts and document reader
│   │   │   ├── trash/          # User recovery view for soft-deleted chats
│   │   │   └── ChatScreen.tsx  # Dual-jurisdiction chat workspace with citation drawer
│   │   ├── auth/               # Google OAuth callback handler
│   │   ├── credits/            # Attribution and credits page
│   │   ├── privacy/            # Public Privacy Policy page
│   │   ├── terms/              # Public Terms of Use page
│   │   ├── layout.tsx          # Root HTML layout and theme initialization
│   │   └── page.tsx            # Public landing page
│   ├── components/             # Reusable React UI components (chat, landing, legal, navigation)
│   ├── content/                # Static content modules, legal config, registries, and SVG art
│   ├── lib/                    # Shared utilities, AI pipeline (src/lib/ai/answer.ts), chunker, Supabase clients
│   └── types/                  # TypeScript types for chat, answers, admin, herbs, and requests
├── .env.example                # Template listing required environment variable names
├── package.json                # Dependencies and npm scripts (dev, build, start, lint)
└── README.md                   # Project documentation
```

---

## 🗺️ Roadmap

- [x] Google sign-in via Supabase Authentication
- [x] Ask Sahayak chat with verbatim statutory citations
- [x] Confidence labels (High, Medium, Low) displayed only on source-cited answers
- [x] Dual-jurisdiction partition (India vs. International)
- [x] Classify My Product regulatory decision tree
- [x] Source Library with readable statutory texts
- [x] Saved Answers notebook with custom research notes
- [x] IP Basics educational modules and searchable legal glossary
- [x] 8-era History of Ayurveda and traditional knowledge IP
- [x] Comprehensive Herb Library with classical references and ABS details
- [x] Human-facilitator escalation workflow (`My Requests` & `Admin Requests`)
- [x] Tamper-proof server-side daily question limiting (`consume_question` RPC)
- [x] Dedicated Privacy Policy, Terms of Use, and consent gate (`/privacy`, `/terms`, `/app/accept`)
- [x] Admin document library with PDF extraction, preview, version archiving, and trash recovery
- [x] Adaptive light and dark theme support
- [ ] Ingestion of additional Acts, regulatory notifications, and international treaties
- [ ] Production deployment on custom domain
- [ ] Multilingual answers via Bhashini
- [ ] Voice query input and audio read-aloud support
- [ ] Traditional knowledge regulatory knowledge graph

---

## ⚠️ Known Limitations

- **Preview AI Models:** The Gemini generation models currently used (`gemini-3.1-flash-lite-preview` and `gemini-3-flash-preview`) are preview versions that Google may rename, update, or retire.
- **Free-Tier & Daily Usage Limits:** Usage is subject to Gemini API rate/quota limits as well as the app's daily per-user question limit (`20` questions/day by default, resetting at midnight IST).
- **Informational Only:** Answers are information, not legal advice, and depend strictly on the statutory documents currently indexed in the database.

---

## ⚖️ Disclaimer

**IP-SAKTI Sahayak provides information, not legal advice.**

The content, analysis, and classifications generated by this application are for educational and preliminary decision-support purposes only. They are based on indexed statutory texts and regulatory rules and do not constitute formal legal counsel, patent attorney opinions, or certified regulatory clearances. Users must consult licensed patent agents, advocates, or regulatory specialists for formal legal advice and statutory filings.
