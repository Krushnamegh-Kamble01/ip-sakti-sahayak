import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { LEGAL_VERSION, LEGAL_CONFIG, getLegalValue } from "@/content/legalConfig";
import AcceptTermsClient from "./AcceptTermsClient";

export const metadata = {
  title: "Terms of Use & Privacy Acceptance · IP Sakti Sahayak",
  description: "One-time terms of use and privacy policy acceptance step for signed-in users.",
};

export default async function AcceptTermsPage() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  // Check if the signed-in user has already accepted the current LEGAL_VERSION
  const { data: profile } = await supabase
    .from("profiles")
    .select("accepted_terms_version")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.accepted_terms_version === LEGAL_VERSION) {
    redirect("/app");
  }

  const contactEmail = getLegalValue(LEGAL_CONFIG.contactEmail);

  return (
    <AcceptTermsClient
      userEmail={user.email ?? ""}
      contactEmail={contactEmail}
      legalVersion={LEGAL_VERSION}
    />
  );
}
