import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { TwoFactorAuth } from "@/features/auth/components/TwoFactorAuth";

export default async function TwoFactorAuthPage() {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">セキュリティ設定</h1>
      <TwoFactorAuth userId={userId} />
    </div>
  );
} 