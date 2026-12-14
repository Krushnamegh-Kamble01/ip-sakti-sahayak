export type ProductResult =
  | "Classical (generic) medicine"
  | "Phytopharmaceutical"
  | "New / non-classical drug"
  | "Patent or proprietary medicine"
  | "Ayurveda Aahar / nutraceutical"
  | "Cosmetic"
  | "Needs a closer look";

export interface QuestionOption {
  id: string;
  label: string;
  sublabel?: string;
  nextQuestionId?: number;
  result?: ProductResult;
}

export interface QuestionNode {
  id: number;
  stepName: string;
  question: string;
  hint?: string;
  options: QuestionOption[];
}

/**
 * Deterministic decision tree for Ayurvedic and herbal product classification.
 * All paths and outcomes are strictly governed by fixed legal rules, never by AI.
 */
export const QUESTION_TREE: Record<number, QuestionNode> = {
  1: {
    id: 1,
    stepName: "Product Purpose",
    question: "What is the product for?",
    hint: "Identify the primary intended utility or commercial purpose of your product.",
    options: [
      {
        id: "1-medicine",
        label: "Medicine",
        sublabel: "Treats, prevents or manages a health condition",
        nextQuestionId: 2,
      },
      {
        id: "1-food",
        label: "Food or dietary product",
        sublabel: "Dietary supplement, functional food, or nutritional nourishment",
        nextQuestionId: 5,
      },
      {
        id: "1-cosmetic",
        label: "Cosmetic",
        sublabel: "Cleans, perfumes, protects, or beautifies skin, hair, or teeth",
        nextQuestionId: 6,
      },
    ],
  },
  2: {
    id: 2,
    stepName: "Classical Formula Verification",
    question:
      "Is the formula and method taken exactly from an authoritative classical text listed in the First Schedule?",
    hint: "The First Schedule to the Drugs and Cosmetics Act, 1940 enumerates authoritative texts (e.g. Charaka Samhita, Sushruta Samhita, Ashtanga Hridaya, Ayurvedic Formulary of India).",
    options: [
      {
        id: "2-yes",
        label: "Yes, exactly",
        sublabel: "Formula, ingredients, and method of preparation are verbatim from a First Schedule text",
        result: "Classical (generic) medicine",
      },
      {
        id: "2-modified",
        label: "Modified",
        sublabel: "Based on classical ingredients, but modified in processing, vehicle, or proportion",
        nextQuestionId: 3,
      },
      {
        id: "2-own-formula",
        label: "My own formula",
        sublabel: "Proprietary formulation developed internally or derived from novel combinations",
        nextQuestionId: 3,
      },
      {
        id: "2-not-sure",
        label: "Not sure",
        sublabel: "Uncertain whether the exact text or recipe is recognized in the First Schedule",
        result: "Needs a closer look",
      },
    ],
  },
  3: {
    id: 3,
    stepName: "Extraction & Processing Standard",
    question:
      "Is it a standardised, purified extract or fraction of a plant, rather than the whole herb or a classical preparation?",
    hint: "Phytopharmaceuticals require standardized purified fractions with quantified bioactive markers, distinguishing them from traditional aqueous or hydroalcoholic extracts.",
    options: [
      {
        id: "3-yes",
        label: "Yes",
        sublabel: "Purified fraction of an extract with defined minimum bioactive markers (min. 4 bio-markers)",
        result: "Phytopharmaceutical",
      },
      {
        id: "3-no",
        label: "No",
        sublabel: "Whole botanical material, coarse/fine powder (churna), traditional decoction (kvatha), or simple aqueous/hydroalcoholic extract",
        nextQuestionId: 4,
      },
      {
        id: "3-not-sure",
        label: "Not sure",
        sublabel: "Uncertain about the biochemical fractionation level or regulatory extract classification",
        result: "Needs a closer look",
      },
    ],
  },
  4: {
    id: 4,
    stepName: "Novelty & Safety Validation",
    question:
      "Does it claim a new use, or contain a new ingredient or dose, that would need proof of safety and effectiveness?",
    hint: "New indications, new routes of administration, or novel dosages typically mandate CDSCO clinical investigation and safety dossier submission.",
    options: [
      {
        id: "4-yes",
        label: "Yes",
        sublabel: "Novel therapeutic indication, modified route, or new active dose requiring formal clinical trials",
        result: "New / non-classical drug",
      },
      {
        id: "4-no",
        label: "No",
        sublabel: "Uses classical ingredients within traditional therapeutic boundaries under Section 3(h) rules",
        result: "Patent or proprietary medicine",
      },
      {
        id: "4-not-sure",
        label: "Not sure",
        sublabel: "Unclear whether the therapeutic claim or dosage exceeds traditional limits",
        result: "Needs a closer look",
      },
    ],
  },
  5: {
    id: 5,
    stepName: "Food Claim Assessment",
    question: "Does it claim to treat or cure a disease?",
    hint: "Under FSSAI (Ayurveda Aahar) Regulations, 2022, food products must never claim disease prevention, diagnosis, treatment, or cure.",
    options: [
      {
        id: "5-no",
        label: "No",
        sublabel: "Exclusively promotes general wellness, physiological nourishment, or traditional dietary sustenance",
        result: "Ayurveda Aahar / nutraceutical",
      },
      {
        id: "5-yes",
        label: "Yes",
        sublabel: "Claims therapeutic, curative, or medical efficacy against a recognized pathology",
        nextQuestionId: 2,
      },
      {
        id: "5-not-sure",
        label: "Not sure",
        sublabel: "Uncertain whether the marketing copy crosses into a medicinal claim",
        result: "Needs a closer look",
      },
    ],
  },
  6: {
    id: 6,
    stepName: "Cosmetic vs Therapeutic Claim",
    question:
      "Does it make a therapeutic claim, such as treating hair loss or a skin disease?",
    hint: "Cosmetics are legally restricted to cleansing, beautifying, or altering appearance. Claims to treat alopecia, eczema, or acne shift regulation to the drug framework.",
    options: [
      {
        id: "6-no",
        label: "No",
        sublabel: "Restricted strictly to cleansing, grooming, conditioning, or beautifying skin and hair",
        result: "Cosmetic",
      },
      {
        id: "6-yes",
        label: "Yes",
        sublabel: "Claims to cure, alleviate, or prevent hair fall, baldness, psoriasis, or skin infections",
        nextQuestionId: 2,
      },
      {
        id: "6-not-sure",
        label: "Not sure",
        sublabel: "Unclear whether the promised outcome is considered cosmetic or therapeutic under Schedule S / ASU rules",
        result: "Needs a closer look",
      },
    ],
  },
};

export interface TopicSubQuery {
  topic: string;
  query: string;
}

/**
 * Focused per-topic sub-queries used to retrieve authoritative statutory provisions
 * across all relevant Indian Acts for each classified category.
 */
export const CATEGORY_EXPLANATION_TOPICS: Record<ProductResult, TopicSubQuery[]> = {
  "Classical (generic) medicine": [
    {
      topic: "Patentability & Traditional Knowledge",
      query:
        "What does Section 3(p) of the Patents Act, 1970 say about patentability of traditional knowledge and classical Ayurvedic formulations?",
    },
    {
      topic: "Biodiversity Approval & Prior Intimation",
      query:
        "What are the Biological Diversity Act, 2002 requirements for prior intimation to the State Biodiversity Board by Indian entities and National Biodiversity Authority (NBA) approval for foreign entities when using biological resources?",
    },
    {
      topic: "Drug Licensing & Manufacture",
      query:
        "What are the licensing and manufacturing requirements for Ayurvedic, Siddha and Unani (ASU) drugs under Chapter IVA and the First Schedule of the Drugs and Cosmetics Act, 1940?",
    },
  ],
  "Phytopharmaceutical": [
    {
      topic: "Patentability of Purified Fractions & Processes",
      query:
        "What does the Patents Act, 1970 require for patentability of isolated, purified or standardized plant fractions and extraction processes, including Section 3(d), Section 3(e), and Section 3(p)?",
    },
    {
      topic: "Drug Approval & Clinical Evaluation",
      query:
        "What are the regulatory approval, safety, and clinical trial requirements for phytopharmaceutical drugs under the Drugs and Cosmetics Act, 1940 and Rules?",
    },
    {
      topic: "Biodiversity Approval & Prior Intimation",
      query:
        "What prior intimation or approval is required under the Biological Diversity Act, 2002 from the State Biodiversity Board or National Biodiversity Authority for commercial utilization of biological resources?",
    },
  ],
  "New / non-classical drug": [
    {
      topic: "Patentability & Exclusions",
      query:
        "What are the patentability requirements and exclusions under Section 3 of the Patents Act, 1970 for new herbal combinations, novel indications, or modified Ayurvedic formulations?",
    },
    {
      topic: "Drug Safety, Clinical Trials & Licensing",
      query:
        "What safety, efficacy, clinical trial, and licensing requirements apply to non-classical or new Ayurvedic, Siddha and Unani drugs under the Drugs and Cosmetics Act, 1940 and Rules?",
    },
    {
      topic: "Biodiversity Approval & Prior Intimation",
      query:
        "What prior intimation to the State Biodiversity Board or approval from the National Biodiversity Authority is required under the Biological Diversity Act, 2002 for researching and commercializing biological resources?",
    },
  ],
  "Patent or proprietary medicine": [
    {
      topic: "ASU Proprietary Medicine Licensing",
      query:
        "What does Section 3(h) and Chapter IVA of the Drugs and Cosmetics Act, 1940 require for patent or proprietary Ayurvedic, Siddha and Unani medicines manufactured from First Schedule ingredients?",
    },
    {
      topic: "Patentability Restrictions",
      query:
        "How does Section 3(p) of the Patents Act, 1970 apply to proprietary formulations derived from traditional knowledge or known Ayurvedic ingredients?",
    },
    {
      topic: "Biodiversity Approval & Prior Intimation",
      query:
        "What are the Biological Diversity Act, 2002 prior intimation and access and benefit sharing (ABS) obligations for commercial use of Indian biological resources?",
    },
  ],
  "Ayurveda Aahar / nutraceutical": [
    {
      topic: "Ayurveda Aahar Standards & Claims",
      query:
        "What does the Food Safety and Standards (Ayurveda Aahar) Regulations, 2022 require regarding permissible ingredients, labeling, and prohibition of disease treatment or cure claims?",
    },
    {
      topic: "Boundary with Ayurvedic Drugs",
      query:
        "How does the Drugs and Cosmetics Act, 1940 distinguish Ayurvedic, Siddha and Unani drugs from food or dietary products under Section 3(a) and Chapter IVA?",
    },
    {
      topic: "Biodiversity Approval & Prior Intimation",
      query:
        "What are the Biological Diversity Act, 2002 prior intimation and access and benefit sharing (ABS) duties when sourcing biological resources for food or nutraceutical products?",
    },
  ],
  "Cosmetic": [
    {
      topic: "Cosmetic Definition & Standards",
      query:
        "How does the Drugs and Cosmetics Act, 1940 define cosmetics and regulate cosmetic manufacture, standards, and labeling?",
    },
    {
      topic: "Prohibition of Therapeutic Claims",
      query:
        "When does a therapeutic or disease-treatment claim shift a herbal skin or hair product from a cosmetic to an Ayurvedic, Siddha or Unani drug under the Drugs and Cosmetics Act, 1940?",
    },
    {
      topic: "Biodiversity Approval & Prior Intimation",
      query:
        "What prior intimation to the State Biodiversity Board or approval from the National Biodiversity Authority is required under the Biological Diversity Act, 2002 for commercial use of botanical ingredients in cosmetics?",
    },
  ],
  "Needs a closer look": [
    {
      topic: "Drug, Food & Cosmetic Boundaries",
      query:
        "How do the Drugs and Cosmetics Act, 1940 and FSSAI Ayurveda Aahar Regulations, 2022 distinguish between Ayurvedic drugs, proprietary medicines, cosmetics, and food products?",
    },
    {
      topic: "Patentability & Traditional Knowledge",
      query:
        "What does Section 3(p) of the Patents Act, 1970 state regarding traditional knowledge and patentability of herbal formulations?",
    },
    {
      topic: "Biodiversity Approval & Prior Intimation",
      query:
        "What prior intimation and approval obligations apply under the Biological Diversity Act, 2002 for commercial utilization of biological resources?",
    },
  ],
};

/**
 * General plain-language descriptions for each product category.
 * Specific statutory rules and citations are provided separately in the sourced explanation below.
 */
export const CATEGORY_DESCRIPTIONS: Record<ProductResult, string> = {
  "Classical (generic) medicine":
    "Based on your answers, this product falls into the classical medicine category — a formulation prepared directly from an authoritative traditional recipe without modification.",
  "Phytopharmaceutical":
    "Based on your answers, this product falls into the phytopharmaceutical category — a standardized, purified botanical extract or fraction with defined bioactive markers.",
  "New / non-classical drug":
    "Based on your answers, this product falls into the new or non-classical drug category — a medicinal formulation proposing a new use, ingredient, route, or dosage.",
  "Patent or proprietary medicine":
    "Based on your answers, this product falls into the patent or proprietary medicine category — a medicinal formulation using traditional ingredients in a proprietary or modified combination.",
  "Ayurveda Aahar / nutraceutical":
    "Based on your answers, this product falls into the Ayurveda Aahar or nutraceutical category — a food or dietary product intended for general nourishment rather than treating a disease.",
  "Cosmetic":
    "Based on your answers, this product falls into the cosmetic category — a topical product intended for cleansing, grooming, or beautifying without therapeutic claims.",
  "Needs a closer look":
    "Based on your answers, this product involves borderline or uncertain elements across categories and may benefit from a closer review before commercial launch.",
};

