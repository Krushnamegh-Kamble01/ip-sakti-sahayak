<div align="center">

# IP-SAKTI Sahayak

**Source-cited answers on Ayurveda IP and regulation, with the section named.**

[![Next.js](https://img.shields.io/badge/Next.js_16-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Gemini API](https://img.shields.io/badge/Gemini_API-8E75C4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)
[![Status: Live (Beta)](https://img.shields.io/badge/Status-Live_%28Beta%29-brightgreen?style=for-the-badge)](#roadmap)

</div>

---

**IP-SAKTI Sahayak** is a source-cited legal and regulatory assistant built for Ayurveda practitioners, startups, researchers, and growers working with traditional knowledge. It answers questions in plain language using only official statutory texts and regulatory guidelines, naming the exact section or rule while keeping Indian and International legal frameworks strictly separate.

**Live Demo:** [https://ip-sakti-sahayak-alpha.vercel.app](https://ip-sakti-sahayak-alpha.vercel.app)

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
    NextApp --> Content["Sources, Saved, Herbs, Registries, IP Basics, History, Requests, Account"]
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

## 🔎 How Answers Are Made (RAG Pipeline)

```mermaid
flowchart TD
    Q["User Question and Jurisdiction"] --> Limit{"Daily Limit: consume_question"}
    Limit -->|"Reached"| LimitMsg["Show Daily Limit Notice"]
    Limit -->|"Allowed"| Rewrite{"Follow-up Query?"}
    Rewrite -->|"Yes"| Stand["Rewrite Standalone Query"]
    Rewrite -->|"No"| Embed["Embed: gemini-embedding-001 (768d)"]
    Stand --> Embed
    Embed --> Search["Search: match_chunks (Top 5)"]
    Search --> Thresh{"Similarity >= 0.55?"}
    Thresh -->|"No"| Refuse["Refuse Safely, No Guessing"]
    Thresh -->|"Yes"| Prompt["Build Prompt (8,000 chars/chunk)"]
    Prompt --> Gen["Generate with Model Chain"]
    Gen --> Fallback{"Error 404/408/429/503/Net?"}
    Fallback -->|"Yes, next model"| Gen
    Fallback -->|"Success"| Cite["Answer, Citations and Confidence"]
    Cite --> Actions["Save or Talk to Facilitator"]
```

1. **Question & Jurisdiction:** The user submits a question with the **India** or **International** toggle active.
2. **Daily Limit Check:** The server calls `consume_question` in Supabase before any AI call. If the user's daily limit is reached, a reset notice (midnight India time) is returned immediately. If the database check fails, the request fails closed.
3. **Follow-Up Query Rewriting:** Short follow-up questions with chat history are rewritten into a standalone search query using `gemini-3.1-flash-lite-preview` (6-second timeout).
4. **Query Embedding:** The query is embedded into a 768-dimensional vector using `gemini-embedding-001` (`RETRIEVAL_QUERY`).
5. **Jurisdiction-Filtered Vector Search:** Supabase runs `match_chunks` via `pgvector`, returning the top **5** section-level chunks from the selected jurisdiction only.
6. **Similarity Threshold Guardrail:** If no chunks meet the `0.55` similarity threshold, Sahayak refuses safely and lists active sources instead of guessing.
7. **Grounded Prompt Building:** Each retrieved chunk is trimmed to at most **8,000 characters** for the prompt (while citations keep the full original passage text), paired with strict instructions to answer only from the provided passages.
8. **Model Fallback Chain:** Generation tries `gemini-3.1-flash-lite-preview`, then `gemini-3.5-flash-lite`, `gemini-3.8-flash`, and `gemini-3-flash-preview` in order (25-second per-model timeout, 40-second total cap). On `404`, `408`, `429`, `503`, or network errors, it moves directly to the next model with no retry loops. If a model returns a `400` error rejecting `thinkingConfig`, that model is retried once without it.
9. **Citations, Confidence & Next Steps:** The answer is returned with clickable section citation chips, a confidence label (**High**, **Medium**, or **Low**), and options to save the answer or **Talk to a human facilitator**.

### Document Ingestion Flow

```mermaid
flowchart TD
    Upload["Admin Uploads PDF"] --> Extract["Extract Full Text"]
    Extract --> Clean["Clean Headers and Footnotes"]
    Clean --> Chunk["Section-Aware Chunking"]
    Chunk --> Preview["Preview and Quality Warnings"]
    Preview -->|"Confirm"| EmbedDoc["Embed Chunks (768d)"]
    EmbedDoc --> Store["Store in document_chunks"]
    Store --> Version["Archive Replaced Version"]
```

Admins upload an official PDF, inspect the extracted section-level chunks along with any Missing Sections, Sequence Gap, Short Chunks, or Heading Mismatch warnings, and only store and embed the chunks after confirming. Replacing an older document automatically archives the previous version.

---

## ✨ Key Features

- **Cited Answers with Confidence Labels:** Answers include clickable citation chips that open the exact statutory section and full passage text. Confidence labels (**High**, **Medium**, or **Low**) appear only on answers with at least one verified citation.
- **Dual-Jurisdiction Isolation:** A persistent **India / International** toggle keeps each question and answer strictly within the selected legal corpus.
- **Section-Level Source Chunking:** Official Acts are split cleanly by section headings (including headings with footnote numbers and brackets) so citations point to exact statutory sections.
- **Resilient Multi-Model Fallback Chain:** Generation automatically falls back across `gemini-3.1-flash-lite-preview`, `gemini-3.5-flash-lite`, `gemini-3.8-flash`, and `gemini-3-flash-preview` on `404`, `408`, `429`, `503`, or network errors (25s per model, 40s total).
- **Classify My Product:** A guided decision tree that helps classify a product (e.g., classical vs. proprietary formulation, food, cosmetic, or borderline case) and provides a source-cited statutory explanation.
- **Human-Facilitator Escalation:** Users can submit borderline or complex product questions to a human facilitator and track their status under **My Requests**, while admins review and respond via the admin requests queue.
- **Source Library & Reader:** Browse and read indexed official Acts, gazette notifications, and regulatory rules.
- **Herb Library:** Explore medicinal herbs with classical references and regulatory/ABS details.
- **Registries & IP Basics:** Access an official registries directory alongside plain-language IP guides and a searchable legal glossary.
- **Saved Answers:** Bookmark useful answers with their citations and add personal research notes.
- **History of Ayurveda:** An 8-era illustrated timeline tracing Ayurveda from the Vedic Samhitas to modern traditional knowledge IP protection.
- **Privacy, Terms & Consent Gate:** Public Privacy Policy (`/privacy`) and Terms of Use (`/terms`) pages, plus a one-time acceptance step (`/app/accept`) for signed-in users.
- **Account Deletion (30-Day Grace Period):** Users can request account deletion from **Account** (`/app/account`). Signing back in within 30 days shows a full-page notice where deletion can be cancelled; otherwise a daily Vercel cron job permanently purges user data and the auth account.
- **Admin Document Library:** Upload official PDFs, run section-aware chunking with a preview-before-saving step, inspect chunks, archive older versions, and soft-delete or restore documents.
- **Tamper-Proof Daily Question Limit:** A server-side database counter (`daily_usage` table and `consume_question` function) limits questions per user per day and resets at midnight India time (IST).
- **Light & Dark Theme & Trash:** Responsive interface across desktop and mobile screens, plus a **Trash** view for recovering soft-deleted chats.

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** Next.js 16 (App Router, React Server Components, Server Actions)
- **Language:** TypeScript
- **Styling:** Tailwind CSS with responsive typography and light/dark theme variables

### Backend & Data
- **Database:** Supabase (PostgreSQL with the `pgvector` extension for vector search)
- **Authentication:** Supabase Auth with Google OAuth
- **Access Control:** PostgreSQL Row Level Security (RLS) policies on all tables

### AI & Retrieval
- **Embeddings:** Google Gemini API (`gemini-embedding-001`, 768 dimensions)
- **Answer Generation:** Google Gemini API fallback chain (`gemini-3.1-flash-lite-preview`, `gemini-3.5-flash-lite`, `gemini-3.8-flash`, `gemini-3-flash-preview`) with minimal thinking for fast, plain-language responses
- **Guardrails:** Similarity threshold check (`0.55`) and strict grounding to retrieved statutory passages

### Deployment & Tooling
- **Hosting:** Vercel (including daily cron jobs via `vercel.json`)
- **Version Control:** GitHub

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18.17+ or v20+)
- npm
- A Supabase project with Google OAuth enabled
- A Google Gemini API Key

### Step 1: Clone and Install

```bash
git clone https://github.com/Krushnamegh-Kamble01/ip-sakti-sahayak.git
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
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase service role key used by the daily account purge job (never expose to the browser). |
| `CRON_SECRET` | Secret token protecting the `/api/cron/purge-deleted-accounts` cron route. |

### Step 3: Database Setup

> **Note:** SQL schema setup scripts are not yet included in this repository. Every table in your Supabase PostgreSQL database must have **Row Level Security (RLS)** policies enabled and configured appropriately.

Enable the `pgvector` extension in your Supabase SQL Editor:
```sql
create extension if not exists vector;
```

Ensure the following **11 tables** and **2 functions** exist in your Supabase database:

#### Tables
- **`profiles`**: Stores signed-in user profile details, accepted Terms/Privacy version timestamps, and `deletion_requested_at`.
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

*(Account deletion also uses the Supabase RPC functions `request_account_deletion` and `cancel_account_deletion`.)*

### Step 4: Run Locally

Start the development server:
```bash
npm run dev
```

Open http://localhost:3000 in your browser.

---

## ☁️ Deployment

- **Automatic Vercel Hosting:** The application is hosted on Vercel and deploys automatically on every push to the `main` branch.
- **Vercel Environment Variables:** Configure these environment variable names in your Vercel project settings (same list as in Getting Started):
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `GEMINI_API_KEY`
  - `ADMIN_EMAIL`
  - `DAILY_QUESTION_LIMIT`
  - `SUPABASE_SERVICE_ROLE_KEY`
  - `CRON_SECRET`
- **Supabase OAuth Callback:** In Supabase Authentication URL Configuration, set the live Site URL and add the exact full callback path ``https://<your-domain>/auth/callback`` to Redirect URLs (any mismatch causes silent login failures).
- **Daily Purge Cron:** The scheduled account-purge job is configured in `vercel.json` to run once per day and is protected by `CRON_SECRET`.

---

## 📁 Project Structure

```text
ip-sakti-sahayak/
├── public/                                 # Static icons, vector graphics, and landing assets
├── src/
│   ├── proxy.ts                            # Request proxy handling auth sessions, admin, consent, and deletion-pending routing
│   ├── app/                                # Next.js App Router pages, API routes, and server actions
│   │   ├── admin/                          # Admin console for document library and management
│   │   │   ├── new/                        # PDF upload, section-aware chunking preview, and embedding
│   │   │   └── requests/                   # Admin queue for human-facilitator escalation requests
│   │   ├── api/
│   │   │   └── cron/
│   │   │       └── purge-deleted-accounts/ # Secured daily cron route purging accounts past the 30-day grace period
│   │   ├── app/                            # Authenticated application workspace
│   │   │   ├── accept/                     # One-time Terms of Use and Privacy Policy acceptance page
│   │   │   ├── account/                    # Account settings and "Delete my account" flow
│   │   │   ├── classify/                   # Classify My Product interactive decision tree
│   │   │   ├── deletion-pending/           # Full-page grace-period notice with Cancel deletion and Sign out
│   │   │   ├── herbs/                      # Herb Library list and detail pages
│   │   │   ├── history/                    # 8-era History of Ayurveda & traditional knowledge IP
│   │   │   ├── ip-basics/                  # IP fundamentals & searchable legal glossary
│   │   │   ├── registries/                 # Official IP and regulatory registries directory
│   │   │   ├── requests/                   # User view for submitted facilitator escalation requests
│   │   │   ├── saved/                      # Bookmarked answers and research notes
│   │   │   ├── sources/                    # Source Library of official Acts and document reader
│   │   │   ├── trash/                      # User recovery view for soft-deleted chats
│   │   │   └── ChatScreen.tsx              # Dual-jurisdiction chat workspace with citation drawer
│   │   ├── auth/                           # Google OAuth callback handler
│   │   ├── credits/                        # Attribution and credits page
│   │   ├── privacy/                        # Public Privacy Policy page
│   │   ├── terms/                          # Public Terms of Use page
│   │   ├── layout.tsx                      # Root HTML layout and theme initialization
│   │   └── page.tsx                        # Public landing page
│   ├── components/
│   │   ├── AppShell.tsx                    # Client layout shell toggling TopMenuBar by pathname
│   │   └── ...                             # Reusable UI components (chat, landing, legal, navigation)
│   ├── content/                            # Static content modules, legal config, registries, and SVG art
│   ├── lib/                                # Shared utilities, AI pipeline (src/lib/ai/answer.ts), chunker, Supabase clients
│   └── types/                              # TypeScript types for chat, answers, admin, herbs, and requests
├── .env.example                            # Template listing required environment variable names
├── package.json                            # Dependencies and npm scripts (dev, build, start, lint)
├── vercel.json                             # Daily cron schedule for /api/cron/purge-deleted-accounts
└── README.md                               # Project documentation
```

---

## 🗺️ Roadmap

- [x] Google sign-in via Supabase Authentication
- [x] Ask Sahayak chat with verbatim statutory citations
- [x] Confidence labels (High, Medium, Low) displayed only on source-cited answers
- [x] Dual-jurisdiction partition (India vs. International)
- [x] Section-level source chunking with footnoted-heading handling
- [x] Resilient multi-model Gemini fallback chain
- [x] Classify My Product regulatory decision tree
- [x] Source Library with readable statutory texts
- [x] Saved Answers notebook with custom research notes
- [x] IP Basics educational modules and searchable legal glossary
- [x] 8-era History of Ayurveda and traditional knowledge IP
- [x] Comprehensive Herb Library with classical references and ABS details
- [x] Human-facilitator escalation workflow (`My Requests` & `Admin Requests`)
- [x] Tamper-proof server-side daily question limiting (`consume_question` RPC)
- [x] Dedicated Privacy Policy, Terms of Use, and consent gate (`/privacy`, `/terms`, `/app/accept`)
- [x] Account deletion with 30-day grace period and daily purge cron job
- [x] Admin document library with PDF extraction, preview, version archiving, and trash recovery
- [x] Adaptive light and dark theme support
- [x] Production deployment on Vercel
- [ ] Trade Marks Act, Designs Act, Copyright Act, and Plant Varieties Act
- [ ] Drugs and Cosmetics Rules, 1945 and New Drugs and Clinical Trials Rules, 2019
- [ ] 2024 Patent Rules and Biological Diversity Rules
- [ ] Paid Gemini API plan with a budget cap
- [ ] Ingestion of additional regulatory notifications and international treaties
- [ ] Multilingual answers via Bhashini
- [ ] Voice query input and audio read-aloud support
- [ ] Traditional knowledge regulatory knowledge graph

---

## ⚠️ Known Limitations

- **Preview AI Models & Free-Tier Quotas:** The Gemini generation models currently used (`gemini-3.1-flash-lite-preview`, `gemini-3.5-flash-lite`, `gemini-3.8-flash`, and `gemini-3-flash-preview` in the fallback chain) are preview versions, and Gemini free-tier quotas can cause temporary "busy" messages during peak demand. Answers are also subject to the app's daily per-user question limit (`20` questions/day by default, resetting at midnight IST).
- **Current Statutory Coverage:** The indexed library currently covers the Patents Act, Biological Diversity Act, Geographical Indications Act, Drugs and Cosmetics Act, and Drugs and Magic Remedies Act, with additional Acts and rules planned.
- **Informational Only:** Answers are information, not legal advice, and depend strictly on the statutory documents currently indexed in the database.

---

## ⚖️ Disclaimer

**IP-SAKTI Sahayak provides information, not legal advice.**

The content, analysis, and classifications generated by this application are for educational and preliminary decision-support purposes only. They are based on indexed statutory texts and regulatory rules and do not constitute formal legal counsel, patent attorney opinions, or certified regulatory clearances. Users must consult licensed patent agents, advocates, or regulatory specialists for formal legal advice and statutory filings.
