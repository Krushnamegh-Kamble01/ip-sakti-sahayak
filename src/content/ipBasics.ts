export interface IpTopicItem {
  id: string;
  number: number;
  title: string;
  summary: string;
  keyPoints: string[];
  laws?: string;
  askPrompt?: string;
  hasClassifierLink?: boolean;
}

export interface IpBasicsData {
  india: IpTopicItem[];
  international: IpTopicItem[];
}

export const IP_BASICS_DATA: IpBasicsData = {
  india: [
    {
      id: "patents",
      number: 1,
      title: "Patents",
      summary: "Protects new inventions.",
      keyPoints: [
        "An invention must be new, involve an inventive step and be capable of industrial application.",
        "Protection can last up to 20 years from filing.",
        "Section 3(p) excludes an invention that is in effect traditional knowledge, or an aggregation or duplication of known properties of traditionally known components.",
        "Sections 3(d) and 3(e) also exclude new forms of known substances without better efficacy and mere mixtures with no combined effect.",
        "Applicants may need to disclose the source of biological material.",
      ],
      laws: "Patents Act, 1970 and the Patents Rules.",
      askPrompt: "Can a classical Ayurvedic formulation be patented in India?",
    },
    {
      id: "geographical-indications",
      number: 2,
      title: "Geographical indications",
      summary: "Protects names of goods tied to a place.",
      keyPoints: [
        "The goods' quality or reputation must be linked to their origin.",
        "Registration lasts 10 years and can be renewed.",
        "Producers register as authorised users.",
        "It protects the name, not the method.",
      ],
      laws: "Geographical Indications of Goods (Registration and Protection) Act, 1999.",
      askPrompt: "Who can apply for registration of a geographical indication?",
    },
    {
      id: "trade-marks",
      number: 3,
      title: "Trade marks",
      summary: "Protects brand names, logos and pack shapes.",
      keyPoints: [
        "The mark must be distinctive.",
        "Registration lasts 10 years and can be renewed.",
        "It does not protect the formulation.",
        "Claims on labels are also controlled by advertising rules.",
      ],
      laws: "Trade Marks Act, 1999.",
      askPrompt: "How do I protect an Ayurvedic brand name?",
    },
    {
      id: "copyright",
      number: 4,
      title: "Copyright",
      summary: "Protects original written and artistic works.",
      keyPoints: [
        "Covers books, label artwork and website text.",
        "Usually lasts the author's life plus 60 years for literary works.",
        "It protects the expression, not the formulation or the idea.",
      ],
      laws: "Copyright Act, 1957.",
      askPrompt: "Does copyright protect an Ayurvedic formulation, or only the text that describes it?",
    },
    {
      id: "designs",
      number: 5,
      title: "Designs",
      summary: "Protects how a product looks.",
      keyPoints: [
        "Covers shape, pattern and ornament such as a bottle or pack.",
        "The design must be new.",
        "It is registered for 10 years and can be extended once by 5.",
      ],
      laws: "Designs Act, 2000.",
      askPrompt: "How do I protect the design of my product's bottle or pack?",
    },
    {
      id: "plant-varieties",
      number: 6,
      title: "Plant varieties and farmers' rights",
      summary: "Protects new plant varieties and recognises farmers' rights.",
      keyPoints: [
        "A variety must be new, distinct, uniform and stable.",
        "Farmers can save, use and exchange seed under conditions.",
      ],
      laws: "Protection of Plant Varieties and Farmers' Rights Act, 2001.",
      askPrompt: "Can a medicinal plant variety be protected, and what are farmers' rights?",
    },
    {
      id: "trade-secrets",
      number: 7,
      title: "Trade secrets",
      summary: "Protects confidential know-how.",
      keyPoints: [
        "India has no dedicated trade secret statute.",
        "Protection comes from contracts and confidentiality duties.",
        "Filing a patent publishes the invention, so choose between patenting and secrecy.",
      ],
      askPrompt: "Should I patent my formulation or keep it a trade secret?",
    },
    {
      id: "traditional-knowledge-tkdl",
      number: 8,
      title: "Traditional knowledge and the TKDL",
      summary: "Documented Ayurvedic knowledge defends against wrongful patents.",
      keyPoints: [
        "The Traditional Knowledge Digital Library records classical formulations in a form patent examiners can search as prior art.",
        "A formulation found there is hard to patent.",
      ],
      askPrompt: "How does the TKDL stop wrongful patents?",
    },
    {
      id: "biological-resources-abs",
      number: 9,
      title: "Biological resources and benefit sharing (ABS)",
      summary: "Using India's plants and related knowledge can need permission and benefit sharing.",
      keyPoints: [
        "The National Biodiversity Authority and State Biodiversity Boards handle approvals.",
        "Rules differ depending on who is using the resource and for what.",
        "The Act was amended in 2023 and new Rules were made in 2024.",
      ],
      laws: "Biological Diversity Act, 2002 and its Rules.",
      askPrompt: "What is ABS under the Biological Diversity Act?",
    },
    {
      id: "drug-food-cosmetic-rules",
      number: 10,
      title: "Drug, food and cosmetic rules",
      summary: "How a product is regulated decides its IP options.",
      keyPoints: [
        "Classical medicines, proprietary medicines, new drugs, phytopharmaceuticals, Ayurveda Aahar foods and cosmetics are treated differently.",
        "Advertisements claiming to cure listed diseases are restricted.",
      ],
      laws: "Drugs and Cosmetics Act, 1940; Drugs and Magic Remedies (Objectionable Advertisements) Act, 1954; FSSAI regulations.",
      hasClassifierLink: true,
      askPrompt: "What regulatory category does my Ayurvedic product fall under?",
    },
  ],
  international: [
    {
      id: "trips",
      number: 11,
      title: "TRIPS",
      summary: "The World Trade Organization's baseline rules for IP.",
      keyPoints: [
        "Sets minimum standards for patents, trade marks, GIs, copyright and designs.",
        "Patents must last at least 20 years.",
      ],
      laws: "TRIPS Agreement.",
      askPrompt: "What minimum patent protection does the TRIPS Agreement require?",
    },
    {
      id: "cbd-nagoya",
      number: 12,
      title: "Convention on Biological Diversity and the Nagoya Protocol",
      summary: "International rules on access to genetic resources and sharing benefits.",
      keyPoints: [
        "Countries have sovereign rights over their biological resources.",
        "Users need prior informed consent and mutually agreed terms.",
        "India has its own law implementing this.",
      ],
      askPrompt: "What does the Nagoya Protocol require for sharing benefits?",
    },
    {
      id: "wipo-treaty-2024",
      number: 13,
      title: "WIPO treaty on genetic resources and associated traditional knowledge (2024)",
      summary: "Patent applicants must say where the genetic resources or traditional knowledge behind an invention came from.",
      keyPoints: [
        "Aims to stop wrongful patents.",
        "Check its current ratification status before relying on it.",
      ],
      askPrompt: "What must a patent applicant disclose under the WIPO treaty on genetic resources and traditional knowledge?",
    },
    {
      id: "filing-abroad",
      number: 14,
      title: "Filing abroad: PCT, Madrid, Hague, Budapest",
      summary: "Single applications that reach many countries.",
      keyPoints: [
        "PCT for patents, Madrid for trade marks, Hague for designs, Budapest for depositing micro-organisms for patent purposes.",
        "Each country still decides whether to grant.",
      ],
      askPrompt: "How do I file one international patent application through the PCT?",
    },
  ],
};
