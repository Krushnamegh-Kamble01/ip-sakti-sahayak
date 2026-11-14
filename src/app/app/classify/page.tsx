import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import ClassifyScreen from "./ClassifyScreen";

export const metadata = {
  title: "Classify My Product · IP Sakti Sahayak",
  description:
    "Determine the regulatory category and intellectual property requirements for your Ayurvedic formulation.",
};

export default async function ClassifyPage() {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/");
  }

  const name =
    user.user_metadata?.full_name ??
    user.user_metadata?.name ??
    user.email?.split("@")[0] ??
    "User";

  const email = user.email ?? "";

  return (
    <ClassifyScreen
      user={{
        id: user.id,
        name,
        email,
      }}
    />
  );
}

