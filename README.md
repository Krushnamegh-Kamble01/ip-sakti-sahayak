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

**IP-SAKTI Sahayak** is a source-cited legal and regulatory intelligence assistant built for practitioners, innovators, startups, and researchers working with Ayurveda, Siddha, Unani, and traditional knowledge. It provides direct, verified statutory answers grounded strictly in official legislative texts and regulatory guidelines. Every substantive response references the exact section or rule, keeping Indian and International legal frameworks strictly separate.

---

## ⚠️ The Problem

Ayurvedic products and formulations exist at the crossroads of several complex, overlapping legal frameworks:
- **Patents & Prior Art:** Patentability exclusions under Indian Patents Act Section 3(p) and traditional knowledge documentation.
- **Biodiversity & ABS:** Access and Benefit Sharing (ABS) compliance and mandatory State Biodiversity Board approvals under the Biological Diversity Act, 2002.
- **Drug vs. Food Classification:** Boundaries between AYUSH drug licensing (Drugs and Cosmetics Act, 1940 / Rules 1945) and FSSAI Ayush Aahar food regulations.
- **Commercial IP:** Geographical Indications (GI), trade marks, copyright, and industrial designs.

Because navigating these intersecting rules is difficult, practitioners, startups, and botanical growers often struggle with regulatory compliance, while classical traditional knowledge remains vulnerable to biopiracy and unauthorized patenting abroad.

---

## 🎯 Our Mission

1. **Plain Answers from Actual Acts:** Provide clear, plain-language answers directly derived from the verbatim text of published Acts, notifications, and rules.
2. **Name the Section:** Every factual claim must be backed by a named statutory provision and accompanied by verbatim citation excerpts.
3. **Keep Jurisdictions Apart:** Prevent regulatory confusion by strictly isolating Indian domestic law from International frameworks (PCT, EPO, USPTO, Nagoya Protocol).
4. **Clear Refusal When No Source Exists:** Maintain rigorous factual fidelity by explicitly stating when an inquiry cannot be answered from the indexed statutory documents, rather than guessing or interpolating.

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    User["User"] --> NextApp["Next.js App (App Router)"]
    NextApp --> Auth["Google Sign-in via Supabase Auth"]
    NextApp --> Chat["Ask Sahayak Chat"]
    NextApp --> Classify["Classify My Product"]
    NextApp --> Content["Source Library, Saved Answers, IP Basics, History"]
    NextApp --> Admin["Admin Document Upload (Chunking & Embeddings)"]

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

- **Cited Answers with Confidence Labels:** Substantive answers include clickable citation chips that open official section titles and passages. Confidence labels (**High**, **Medium**, or **Low**) are shown exclusively on answers with at least one verified citation; refusal and limit notices never display a confidence label.
- **Dual-Jurisdiction Isolation:** A persistent India / International toggle ensures questions are answered solely against the chosen jurisdiction's legal corpus, with every answer tagged accordingly.
- **Classify My Product:** A deterministic regulatory decision tree that walks users through questions regarding classical formulation status, ingredients, and claims, culminating in a classification outcome paired with a source-cited legal explanation.
- **Source Library:** An indexed digital archive of official statutory Acts, gazette notifications, and rules available for in-app reading and review.
- **Saved Answers:** A personal research repository where users can bookmark important answers, review associated statutory citations, and maintain private formulation notes.
- **IP Basics & Glossary:** Structured introductory guides covering patentability, Section 3(p), the Traditional Knowledge Digital Library (TKDL), trademarks, and trade secrets, alongside a searchable legal glossary.
- **History of Ayurveda:** An 8-era interactive chronological overview detailing the evolution of Ayurveda from the Vedic Samhitas, medieval commentaries, and colonial marginalization to the Chopra Committee, post-independence formalization, and modern IP protection.
- **Admin Document Library:** An administrative console for uploading official PDF Acts with automated, section-aware chunking, layout-aware extraction diagnostics, and chunk inspection.
- **Preview Before Saving & Version Archiving:** Admins can preview extracted chunks, review quality diagnostics (such as arrangement-of-sections verification), archive older versions, and edit document metadata.
- **Trash with 30-Day Recovery:** Soft-delete safeguard for administrative documents, allowing full restoration within a 30-day window before permanent purging.
- **Daily Question Limits:** Client- and session-level usage rate limiting to promote balanced API usage and prevent service abuse.
- **Light & Dark Theme:** Responsive, accessible design with customized theme variables reflecting classical Indian aesthetics in both daylight and dark modes.

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** [Next.js 16](https://nextjs.org/) (App Router, React Server Components, Server Actions)
- **Language:** [TypeScript](https://www.typescriptlang.org/) (strict type checking across all components and actions)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) with responsive typography and theme variables

### Backend & Data
- **Database:** [Supabase](https://supabase.com/) (PostgreSQL with `pgvector` extension for vector similarity search)
- **Authentication:** Supabase Auth with Google OAuth provider
- **Access Control:** PostgreSQL Row Level Security (RLS) policies

### AI & Retrieval
- **Embeddings:** Google Gemini API (`text-embedding-004`) for high-dimensional semantic chunk retrieval
- **Reasoning:** Google Gemini API for grounded generation strictly constrained to retrieved statutory passages
- **Guardrails:** Refusal logic when vector proximity is insufficient, avoiding hallucination

### Deployment & Tooling
- **Hosting:** [Vercel](https://vercel.com/)
- **Version Control:** [GitHub](https://github.com/)

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18.17+ or v20+)
- [npm](https://www.npmjs.com/) (or compatible package manager)
- A [Supabase](https://supabase.com/) project
- A [Google Gemini API Key](https://ai.google.dev/)
- A Google Cloud OAuth Client (configured in the Supabase Authentication dashboard)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/<your-username>/ip-sakti-sahayak.git
   cd ip-sakti-sahayak
   ```

2. **Install project dependencies:**
   ```bash
   npm install
   ```

### Environment Setup

Copy `.env.example` to create your local `.env.local` file:
```bash
cp .env.example .env.local
```

Open `.env.local` and define the required values (leave no values in `.env.example` and never commit `.env.local` to version control):
```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
GEMINI_API_KEY=
ADMIN_EMAIL=
DAILY_QUESTION_LIMIT=
```

### Database Setup

1. Open your Supabase project's SQL Editor.
2. Enable the PostgreSQL `pgvector` extension:
   ```sql
   create extension if not exists vector;
   ```
3. Apply your database tables and RLS policies for documents, document chunks, chats, messages, and saved answers. *(Note: The unified SQL schema migration script is being prepared for inclusion in the repository).*

### Run Locally

Start the local development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your web browser.

---

## 📁 Project Structure

```
ip-sakti-sahayak/
├── public/                     # Static icons, vector graphics, and landing assets
├── src/
│   ├── app/                    # Next.js App Router endpoints, pages, and server actions
│   │   ├── admin/              # Admin console for document ingestion and chunk monitoring
│   │   │   └── new/            # PDF upload, section extraction diagnostics, and preview
│   │   ├── app/                # Main authenticated application workspace
│   │   │   ├── classify/       # Classify My Product interactive decision tree
│   │   │   ├── herbs/          # Herb regulatory reference view
│   │   │   ├── history/        # 8-era History of Ayurveda & traditional knowledge IP
│   │   │   ├── ip-basics/      # IP fundamentals & searchable regulatory glossary
│   │   │   ├── saved/          # Bookmarked answers and research notes
│   │   │   ├── sources/        # Source library of official statutory Acts
│   │   │   ├── trash/          # Admin soft-deleted document recovery (30-day retention)
│   │   │   └── ChatScreen.tsx  # Dual-jurisdiction chat workspace with citation drawer
│   │   ├── auth/               # Google OAuth authentication routes and callback handlers
│   │   ├── credits/            # Attribution and credits page
│   │   ├── layout.tsx          # Root HTML layout and theme script
│   │   └── page.tsx            # Public landing page with bespoke hero illustrations
│   ├── components/             # Modular React UI components
│   │   ├── chat/               # MessageBubble, CitationDrawer, ChatInput, and jurisdiction controls
│   │   └── landing/            # Landing page sections, feature cards, and graphics
│   ├── content/                # Static informational datasets and bespoke art
│   │   ├── history.ts          # Historical timeline text and metadata
│   │   ├── historyArt/         # Custom inline SVG illustrations for historical eras
│   │   └── ipBasics.ts         # IP fundamentals articles and glossary dictionary
│   ├── lib/                    # Shared utility libraries and backend integrations
│   │   ├── ai/                 # Gemini API client, embedding logic, and prompt schemas
│   │   ├── supabase/           # Browser, server, and administrative Supabase clients
│   │   ├── chunker.ts          # Section-aware legal text chunking and heading parser
│   │   ├── classificationTree.ts # Regulatory decision tree logic and category mappings
│   │   └── sectionSort.ts      # Alphanumeric sorting for statutory sections (e.g., 3, 3A, 4)
│   └── types/                  # TypeScript interface declarations (chat, saved, sources)
├── .env.example                # Template defining required environment variable names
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
- [x] Admin document library with PDF extraction and section-aware chunking
- [x] Collapsible extraction diagnostics and chunk debug inspector
- [x] Document version archiving and 30-day trash recovery
- [x] Adaptive light and dark theme support
- [ ] Ingestion of additional Acts, regulatory notifications, and international treaties
- [ ] Comprehensive Herb Library with classical indications and ABS status
- [ ] Human-facilitator escalation for complex or borderline formulations
- [ ] Tamper-proof server-side daily question limiting
- [ ] Dedicated Privacy Policy and Terms of Service pages
- [ ] Production deployment on custom domain
- [ ] Multilingual answers via Bhashini
- [ ] Voice query input and audio read-aloud support
- [ ] Traditional knowledge regulatory knowledge graph

---

## ⚖️ Disclaimer

**IP-SAKTI Sahayak provides information, not legal advice.**

The content, analysis, and classifications generated by this application are for educational and preliminary decision-support purposes only. They are based on indexed statutory texts and regulatory rules and do not constitute formal legal counsel, patent attorney opinions, or certified regulatory clearances. Users must consult licensed patent agents, advocates, or regulatory specialists for formal legal advice and statutory filings.
