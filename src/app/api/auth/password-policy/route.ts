import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { clerkClient } from "@clerk/nextjs/server";

// パスワードポリシーの取得
export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const user = await (await clerkClient()).users.getUser(userId);
    const passwordPolicy = {
      minLength: 8,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: true,
      preventReuse: 5, // 直近5回のパスワードは再利用不可
      expiresInDays: 90, // 90日でパスワード期限切れ
    };

    return NextResponse.json(passwordPolicy);
  } catch (error) {
    console.error("[PASSWORD_POLICY_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

// パスワードポリシーの更新
export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const {
      minLength,
      requireUppercase,
      requireLowercase,
      requireNumbers,
      requireSpecialChars,
      preventReuse,
      expiresInDays,
    } = await req.json();

    // パスワードポリシーの更新
    await fetch(`${process.env.CLERK_API_URL}/organizations/${process.env.CLERK_ORGANIZATION_ID}/password_policy`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}`,
      },
      body: JSON.stringify({
        minLength,
        requireUppercase,
        requireLowercase,
        requireNumbers,
        requireSpecialChars,
        preventReuse,
        expiresInDays,
      }),
    });

    return NextResponse.json({ message: "Password policy updated successfully" });
  } catch (error) {
    console.error("[PASSWORD_POLICY_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 