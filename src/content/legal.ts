import {
  LEGAL_CONFIG,
  getLegalValue,
  type LegalConfig,
} from "./legalConfig";

export interface LegalSectionItem {
  id: string;
  number: number;
  title: string;
  fullTitle: string;
  text: string;
}

/**
 * Generates the Privacy Policy sections using the configured or fallback values.
 */
export function getPrivacyPolicySections(
  config: LegalConfig = LEGAL_CONFIG
): LegalSectionItem[] {
  const ownerName = getLegalValue(config.ownerName);
  const contactEmail = getLegalValue(config.contactEmail);
  const supabaseRegion = getLegalValue(config.supabaseRegion);

  return [
    {
      id: "section-1",
      number: 1,
      title: "Who we are",
      fullTitle: "1. Who we are",
      text: `IP-SAKTI Sahayak is run by ${ownerName}. You can contact us at ${contactEmail}. We decide why and how the personal data described here is used.`,
    },
    {
      id: "section-2",
      number: 2,
      title: "What we collect and why",
      fullTitle: "2. What we collect and why",
      text: "From Google sign-in: your name, email address and profile picture, to create your account and show who is signed in. Your chats: the questions you ask, the answers, your India or International choice and the citations, to give answers, keep your history and apply the daily question limit. Saved answers and your notes, so you can keep them. Classify My Product: your answers and the result, so you can see them again. Facilitator requests: your note, the question and answer you share, your email and our replies, so a person can respond. Technical data: a sign-in session cookie to keep you signed in, your light or dark choice stored on your device, and basic hosting logs such as IP address, time and pages requested, for security and fixing faults.",
    },
    {
      id: "section-3",
      number: 3,
      title: "Who receives your data",
      fullTitle: "3. Who receives your data",
      text: `Supabase, which runs our database and sign-in (hosted in ${supabaseRegion}). Google, for sign-in and for the Gemini service: to search the library and write answers we send Google your question, recent messages from the same chat and matching passages from the library. Vercel, which hosts the website. These services handle data for us under their own terms, and some may process it outside India. We do not sell your data, and we show no advertising.`,
    },
    {
      id: "section-4",
      number: 4,
      title: "How long we keep it",
      fullTitle: "4. How long we keep it",
      text: "Chats until you delete them. A deleted chat stays in Trash for 30 days and is then permanently deleted. Saved answers until you remove them. Facilitator requests for up to 12 months after they are closed. Your account details until you ask us to delete your account.",
    },
    {
      id: "section-5",
      number: 5,
      title: "Your rights",
      fullTitle: "5. Your rights",
      text: `You can ask for a summary of your data, ask us to correct it, ask us to erase it, make a complaint, and nominate another person to exercise these rights for you. Write to ${contactEmail}. You can also withdraw your consent at any time by asking us to delete your account.`,
    },
    {
      id: "section-6",
      number: 6,
      title: "Children",
      fullTitle: "6. Children",
      text: "This service is for people aged 18 and over. We do not knowingly collect data about children.",
    },
    {
      id: "section-7",
      number: 7,
      title: "Security",
      fullTitle: "7. Security",
      text: "The site uses HTTPS, and access rules make sure each user can read only their own chats and requests. Only the administrator can open the admin area. No system is perfectly secure. If a breach affects your data we will tell you as the law requires.",
    },
    {
      id: "section-8",
      number: 8,
      title: "Sensitive details",
      fullTitle: "8. Sensitive details",
      text: "Please do not put passwords, ID numbers, or other people's sensitive details into your questions or notes.",
    },
    {
      id: "section-9",
      number: 9,
      title: "AI answers",
      fullTitle: "9. AI answers",
      text: "Answers are written by an AI using documents in our library. They can be incomplete, out of date or wrong. See the Terms of Use.",
    },
    {
      id: "section-10",
      number: 10,
      title: "Changes",
      fullTitle: "10. Changes",
      text: "When we change this policy we will update the date above, and ask you to accept it again if the change is important.",
    },
    {
      id: "section-11",
      number: 11,
      title: "Complaints",
      fullTitle: "11. Complaints",
      text: `Write to ${contactEmail} first. You may also approach the Data Protection Board of India as the law provides.`,
    },
  ];
}

/**
 * Generates the Terms of Use sections using the configured or fallback values.
 */
export function getTermsOfUseSections(
  config: LegalConfig = LEGAL_CONFIG
): LegalSectionItem[] {
  const ownerName = getLegalValue(config.ownerName);
  const contactEmail = getLegalValue(config.contactEmail);
  const courtCity = getLegalValue(config.courtCity);

  return [
    {
      id: "section-1",
      number: 1,
      title: "What this is",
      fullTitle: "1. What this is",
      text: "IP-SAKTI Sahayak gives general information about intellectual property and regulation for Ayurveda in India and internationally. It is not legal advice, it does not create a lawyer and client relationship, and it does not file anything for you.",
    },
    {
      id: "section-2",
      number: 2,
      title: "Check the sources",
      fullTitle: "2. Check the sources",
      text: "Answers come from documents in our library and can be incomplete, out of date or wrong, and the confidence label is not a guarantee. Always check the official source linked in each citation, and ask a qualified professional before you decide anything important.",
    },
    {
      id: "section-3",
      number: 3,
      title: "Traditional-use content",
      fullTitle: "3. Traditional-use content",
      text: "Pages about herbs and history describe traditional knowledge. They are not medical advice.",
    },
    {
      id: "section-4",
      number: 4,
      title: "Who can use it",
      fullTitle: "4. Who can use it",
      text: "You must be 18 or older and sign in with a Google account.",
    },
    {
      id: "section-5",
      number: 5,
      title: "Acceptable use",
      fullTitle: "5. Acceptable use",
      text: "Do not break the law, try to get around the daily limit, scrape or overload the service, try to reveal or alter how it works, or put sensitive personal details into questions or notes.",
    },
    {
      id: "section-6",
      number: 6,
      title: "Your content",
      fullTitle: "6. Your content",
      text: "Your questions and notes stay yours. You allow us to process them to run the service, and to show a facilitator request to our administrator.",
    },
    {
      id: "section-7",
      number: 7,
      title: "Our content",
      fullTitle: "7. Our content",
      text: `The library holds official public texts, which belong to their publishers. Our own text and drawings belong to ${ownerName}.`,
    },
    {
      id: "section-8",
      number: 8,
      title: "Availability",
      fullTitle: "8. Availability",
      text: "The service may change, be unavailable or stop at any time. It is provided as it is, without promises about accuracy or fitness for a purpose, and to the extent the law allows, we are not liable for loss from relying on it.",
    },
    {
      id: "section-9",
      number: 9,
      title: "Ending access",
      fullTitle: "9. Ending access",
      text: "We may suspend accounts that misuse the service. You can stop using it and ask us to delete your account at any time.",
    },
    {
      id: "section-10",
      number: 10,
      title: "Changes",
      fullTitle: "10. Changes",
      text: "We may update these terms and will change the date above. Using the service after a change means you accept it.",
    },
    {
      id: "section-11",
      number: 11,
      title: "Governing law",
      fullTitle: "11. Governing law",
      text: `These terms are governed by the laws of India, and the courts at ${courtCity} have jurisdiction.`,
    },
    {
      id: "section-12",
      number: 12,
      title: "Contact",
      fullTitle: "12. Contact",
      text: `${contactEmail}.`,
    },
  ];
}
