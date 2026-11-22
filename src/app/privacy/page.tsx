import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import LegalPageLayout from "@/components/legal/LegalPageLayout";
import { LEGAL_VERSION, LEGAL_CONFIG, getEmptyLegalFields } from "@/content/legalConfig";
import { getPrivacyPolicySections } from "@/content/legal";

export const metadata = {
  title: "Privacy Policy · IP Sakti Sahayak",
  description: "Privacy Policy and personal data protection details for IP Sakti Sahayak.",
};

export default async function PrivacyPage() {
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
  const sections = getPrivacyPolicySections(LEGAL_CONFIG);

  return (
    <LegalPageLayout
      title="Privacy Policy"
      lastUpdated={LEGAL_VERSION}
      sections={sections}
      otherPage={{
        label: "Terms of Use",
        href: "/terms",
      }}
      missingConfigKeys={missingConfigKeys}
      isAdmin={isAdmin}
    />
  );
}
