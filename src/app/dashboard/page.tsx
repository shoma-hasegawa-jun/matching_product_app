import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">ダッシュボード</h1>
      <p>ようこそ！あなたのダッシュボードです。</p>
    </div>
  );
} 