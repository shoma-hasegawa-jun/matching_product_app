import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import MatchingHistoryScreen from "@/features/1_matching/screens/MatchingHistoryScreen";

export default async function MatchingHistoryPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  return <MatchingHistoryScreen />;
} 