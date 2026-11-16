// History of Ayurveda curated era data and sources
export interface EraItem {
  id: number;
  title: string;
  date: string;
  paragraph: string;
}

export const eras: EraItem[] = [
  {
    id: 1,
    title: "Healing in the Vedas",
    date: "c. 1500 to 500 BCE",
    paragraph:
      "The oldest Indian texts already name healing plants and remedies. The Atharvaveda is especially rich in them, and later Ayurvedic tradition treats it as a root of the science of life, ayur-veda.",
  },
  {
    id: 2,
    title: "The great compendia",
    date: "roughly 600 BCE to 500 CE (dates debated)",
    paragraph:
      "The Charaka Samhita, centred on internal medicine, and the Sushruta Samhita, centred on surgery, took shape over several centuries and were revised by later editors. Tradition names Atreya as the teacher behind the first and Divodasa Dhanvantari behind the second. Together they set out diagnosis, medicines, diet and the ethics of the physician.",
  },
  {
    id: 3,
    title: "Vagbhata brings it together",
    date: "traditionally around the 7th century CE",
    paragraph:
      "Texts attributed to Vagbhata, the Ashtanga Hridaya and the longer Ashtanga Sangraha, gathered the two earlier schools into one organised body of knowledge. Charaka, Sushruta and Vagbhata are known together as the Brihat Trayi, the great three.",
  },
  {
    id: 4,
    title: "The texts travel",
    date: "from about the 8th century CE",
    paragraph:
      "Ayurvedic works were translated into Tibetan, Arabic, Persian and other languages, and the ideas moved along trade routes and with Buddhism across Asia.",
  },
  {
    id: 5,
    title: "Medicines from minerals",
    date: "early to later medieval period",
    paragraph:
      "Rasashastra, the branch that deals with processed minerals and metals, grew into a major part of the tradition, alongside later works such as the Sharngadhara Samhita.",
  },
  {
    id: 6,
    title: "Under colonial rule",
    date: "18th to early 20th century",
    paragraph:
      "Official support shifted towards Western medicine. Ayurveda carried on through family lineages, traditional teachers and private schools, and reform movements later opened formal colleges.",
  },
  {
    id: 7,
    title: "A system of its own again",
    date: "1970 onward",
    paragraph:
      "In 1970 Parliament passed the Indian Medicine Central Council Act to regulate education and practice. A separate department for Indian systems of medicine was created in 1995, renamed AYUSH in 2003, and became the Ministry of AYUSH in 2014.",
  },
  {
    id: 8,
    title: "Defending the knowledge",
    date: "1997 onward",
    paragraph:
      "In 1997 a US patent on the wound-healing use of turmeric was revoked after India's CSIR showed the knowledge was already documented. That case helped lead to the Traditional Knowledge Digital Library, set up in 2001, which records classical formulations so patent offices can find them. The Biological Diversity Act followed in 2002 and was amended in 2023, and the WIPO treaty on genetic resources and traditional knowledge was adopted in 2024.",
  },
];

export const sources: string[] = [];
