"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

import { answerQuestion } from "@/lib/ai/answer";
import type { Jurisdiction } from "@/types/chat";

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function askQuestionAction({
  chatId,
  question,
  jurisdiction,
}: {
  chatId: string;
  question: string;
  jurisdiction: Jurisdiction;
}) {
  return await answerQuestion({
    chatId,
    question,
    jurisdiction,
  });
}
