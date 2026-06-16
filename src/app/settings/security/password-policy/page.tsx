import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { PasswordPolicy } from "@/features/auth/components/PasswordPolicy";

export default async function PasswordPolicyPage() {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">セキュリティ設定</h1>
      <PasswordPolicy userId={userId} />
    </div>
  );
} 