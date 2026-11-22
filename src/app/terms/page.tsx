import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import LegalPageLayout from "@/components/legal/LegalPageLayout";
import { LEGAL_VERSION, LEGAL_CONFIG, getEmptyLegalFields } from "@/content/legalConfig";
import { getTermsOfUseSections } from "@/content/legal";

export const metadata = {
  title: "Terms of Use · IP Sakti Sahayak",
  description: "Terms of Use and conditions for IP Sakti Sahayak.",
};

export default async function TermsPage() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const isAdmin = Boolean(
    user && adminEmail && user.email?.trim().toLowerCase() === adminEmail
  );

  const missingConfigKeys = getEmptyLegalFields(LEGAL_CONFIG);
  const sections = getTermsOfUseSections(LEGAL_CONFIG);

  return (
    <LegalPageLayout
      title="Terms of Use"
      lastUpdated={LEGAL_VERSION}
      sections={sections}
      otherPage={{
        label: "Privacy Policy",
        href: "/privacy",
      }}
      missingConfigKeys={missingConfigKeys}
      isAdmin={isAdmin}
    />
  );
}
