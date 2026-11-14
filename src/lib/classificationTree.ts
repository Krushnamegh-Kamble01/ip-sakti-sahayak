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

/**
 * Fixed internal questions used to retrieve authoritative statutory requirements
 * for each classified category from Indian legal sources.
 */
export const CATEGORY_EXPLANATION_QUERIES: Record<ProductResult, string> = {
  "Classical (generic) medicine":
    "What does Indian law require for a Classical (generic) medicine Ayurvedic product, covering patentability under Section 3(p) of the Patents Act, biodiversity access and benefit sharing (ABS) under the Biological Diversity Act, and drug licensing under the Drugs and Cosmetics Act?",
  "Phytopharmaceutical":
    "What does Indian law require for a Phytopharmaceutical drug, covering patentability of purified fractions, clinical trial requirements under the Drugs and Cosmetics Rules, and biodiversity access and benefit sharing (ABS) approval from the National Biodiversity Authority?",
  "New / non-classical drug":
    "What does Indian law require for a New / non-classical Ayurvedic drug, covering patentability, CDSCO clinical trial safety proof, state licensing, and biodiversity access and benefit sharing (ABS)?",
  "Patent or proprietary medicine":
    "What does Indian law require for a Patent or proprietary medicine Ayurvedic product under Section 3(h) of the Drugs and Cosmetics Act, covering patentability restrictions under Section 3(p), State Licensing Authority rules, and State Biodiversity Board access and benefit sharing (ABS)?",
  "Ayurveda Aahar / nutraceutical":
    "What does Indian law require for an Ayurveda Aahar / nutraceutical product under FSSAI (Ayurveda Aahar) Regulations, 2022, covering permissible dietary ingredients, prohibition of disease claims, labeling requirements, and National Biodiversity Authority compliance?",
  "Cosmetic":
    "What does Indian law require for an Ayurvedic cosmetic product, covering licensing under the Drugs and Cosmetics Rules, labeling standards, prohibition of therapeutic claims, and biodiversity access and benefit sharing (ABS)?",
  "Needs a closer look":
    "What does Indian law require for borderline or nuanced Ayurvedic formulations, covering the distinction between cosmetics, food, and proprietary ASU drugs, Section 3(p) traditional knowledge patent bars, and biodiversity access and benefit sharing (ABS)?",
};

/**
 * Short descriptive summaries for each product category.
 */
export const CATEGORY_DESCRIPTIONS: Record<ProductResult, string> = {
  "Classical (generic) medicine":
    "Classical Ayurvedic medicines are manufactured strictly according to the recipes and authoritative methods described in the First Schedule texts of the Drugs and Cosmetics Act, 1940. They are governed by classical licensing standards and non-patentable under Section 3(p).",
  "Phytopharmaceutical":
    "Phytopharmaceuticals represent purified and standardized plant fractions with defined bioactive markers, subject to regulatory clinical evaluation and potential patentability for novel extraction processes.",
  "New / non-classical drug":
    "Products proposing novel indications, new dosage forms, or unprecedented herbal combinations that necessitate formal pharmacological and clinical safety validation before licensing.",
  "Patent or proprietary medicine":
    "Formulations containing ingredients mentioned in authoritative ASU texts but prepared according to proprietary or non-classical formulas, regulated under Section 3(h) of the Drugs and Cosmetics Act.",
  "Ayurveda Aahar / nutraceutical":
    "Food or dietary products manufactured according to classical recipes or authoritative culinary traditions, regulated under FSSAI's dedicated Ayurveda Aahar Regulations, 2022 without medicinal disease claims.",
  "Cosmetic":
    "Topical formulations designed exclusively to clean, condition, or beautify skin, hair, or teeth, adhering to Ayurvedic cosmetic manufacturing standards without claiming treatment of medical conditions.",
  "Needs a closer look":
    "Your formulation or intended claims involve borderline nuances between food, cosmetic, and drug classifications that warrant specialized regulatory scrutiny before commercial manufacture.",
};

