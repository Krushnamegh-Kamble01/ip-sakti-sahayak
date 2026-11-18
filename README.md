# IP-SAKTI Sahayak

**IP-SAKTI Sahayak** is a source-cited legal and regulatory intelligence assistant specifically designed for Ayurveda, Siddha, Unani, and traditional knowledge practitioners, researchers, innovators, and manufacturers.

It assists users in navigating complex intellectual property (IP) and regulatory queries—such as patentability under Indian Patents Act Section 3(p), traditional knowledge documentation, Biodiversity Act Access and Benefit Sharing (ABS) compliance, and AYUSH drug licensing vs. FSSAI food regulations.

> **Important Notice:** IP-SAKTI Sahayak provides informational analysis based on statutory texts and indexed guidelines. It does **not** constitute legal advice. Users should consult qualified patent attorneys or regulatory specialists for official filings and formal opinions.

---

## Key Principles & Capabilities

- **Strict Source Grounding & Citations:** Every substantive answer is strictly grounded in official statutory documents and regulations. Every factual claim is paired with clickable citation chips that link directly to the verbatim legal section.
- **Jurisdiction Isolation:** Indian law (Patents Act 1970, Biological Diversity Act 2002, Drugs & Cosmetics Act 1940, FSSAI regulations) and International frameworks (PCT, EPO, USPTO, CBD Nagoya Protocol) are strictly partitioned. Queries are resolved only against the selected jurisdiction's statutory corpora.
- **No Hallucination Refusal:** If no indexed statutory section directly answers the user's inquiry, the assistant transparently informs the user rather than guessing or interpolating.

---

## Main Features

1. **Chat Workspace with Statutory Citations**
   - Natural language queries resolved across Indian or International jurisdictions.
   - Verbatim excerpt drawer showing official section titles, text, and source references.
   - High, Medium, or Low confidence indicators displayed exclusively on answers backed by verified statutory citations.

2. **Classify My Product**
   - Interactive, step-by-step decision tree guiding classical, proprietary, cosmetic, dietary, and borderline Ayurvedic formulations.
   - Instant categorization outcome detailing applicable legal acts, licensing pathways, Section 3(p) patent risks, and Biodiversity Board requirements.

3. **Source Library**
   - Comprehensive repository of indexed legal acts, amendments, gazette notifications, and official guidelines.
   - Direct download links, publication dates, and section counts.

4. **Saved Answers**
   - Personal bookmark library for critical statutory explanations and citations.
   - Add custom formulation notes and research memos with quick jump back to original conversations.

5. **IP Basics & Glossary**
   - Clear, accessible explanations of patentability, Section 3(p), TKDL (Traditional Knowledge Digital Library), trademarks, and trade secrets in traditional medicine.
   - Searchable glossary of legal and regulatory terms.

6. **History of Ayurveda**
   - Rich chronological overview tracing classical Samhitas, colonial period challenges, the Chopra Committee, post-independence AYUSH formalization, and modern global IP protection.

7. **Admin Document Library & PDF Ingestion**
   - Administrative portal for uploading and parsing official PDF Acts and notifications.
   - Automated layout-aware text extraction, table-of-contents alignment, and semantic chunking.
   - Interactive extraction diagnostics with collapsible summary metrics and chunk inspector.

---

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (App Router, React Server Components & Server Actions)
- **Language:** TypeScript
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) with responsive typography and theme variables
- **Database & Auth:** [Supabase](https://supabase.com/) (PostgreSQL with `pgvector` for vector embeddings, row-level security, and authentication)
- **AI & Embeddings:** [Google Gemini API](https://ai.google.dev/) (Retrieval-Augmented Generation with semantic search and reasoning)
- **Hosting & Deployment:** [Vercel](https://vercel.com/)

---

## Getting Started Locally

### Prerequisites

- Node.js 18.17+ or 20+
- npm (or pnpm / yarn)
- A Supabase project with `pgvector` enabled
- A Google Gemini API key

### Installation Steps

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/ip-sakti-sahayak.git
   cd ip-sakti-sahayak
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   Open `.env.local` in your editor and provide your project values:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   GEMINI_API_KEY=
   ADMIN_EMAIL=
   DAILY_QUESTION_LIMIT=
   ```
   *(Note: Never commit `.env.local` to version control; it is ignored by `.gitignore`.)*

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Project Structure

```
├── src/
│   ├── app/
│   │   ├── admin/                # Admin document ingestion & library management
│   │   │   └── new/              # Document upload, extraction preview & diagnostics
│   │   ├── app/                  # Main user application workspace
│   │   │   ├── classify/         # Classify My Product interactive decision tree
│   │   │   ├── history/          # Historical timeline of Ayurveda & IP
│   │   │   ├── ip-basics/        # IP fundamentals & regulatory glossary
│   │   │   ├── saved/            # Bookmarked answers and personal research notes
│   │   │   ├── sources/          # Official source library & statutory acts
│   │   │   └── ChatScreen.tsx    # Interactive chat UI with jurisdiction switching
│   │   ├── layout.tsx            # Root application layout and theme provider
│   │   └── page.tsx              # Landing page
│   ├── components/
│   │   ├── chat/                 # MessageBubble, CitationDrawer, ChatInput
│   │   ├── navigation/           # Top navigation bar, header controls
│   │   └── ui/                   # Shared UI buttons, cards, modal dialogs
│   ├── lib/
│   │   ├── classificationTree.ts # Deterministic regulatory decision tree logic
│   │   ├── gemini.ts             # Gemini API client, embedding & generation prompts
│   │   └── supabase/             # Client, server, and admin Supabase bindings
│   └── types/                    # TypeScript interfaces (chat, answers, saved, sources)
├── public/                       # Static assets and illustrations
├── .env.example                  # Environment variable schema template
└── README.md                     # Project documentation
```

---

## Disclaimer

IP-SAKTI Sahayak is an educational and decision-support tool. It summarizes and retrieves statutory provisions and regulatory guidelines for traditional medicine. It does **not** provide formal legal counsel or establish an attorney-client relationship. Always consult a licensed patent practitioner or regulatory counsel for formal legal assessments and patent filings.
