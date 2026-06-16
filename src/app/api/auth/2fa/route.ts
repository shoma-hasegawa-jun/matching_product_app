import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { clerkClient } from "@clerk/nextjs/server";

// 2FAの設定を取得
export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const user = await (await clerkClient()).users.getUser(userId);
    const twoFactorEnabled = user.twoFactorEnabled;

    return NextResponse.json({
      enabled: twoFactorEnabled,
    });
  } catch (error) {
    console.error("[2FA_GET]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

// 2FAの設定を更新
export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { action, code } = await req.json();

    if (action === "enable") {
      // 2FAを有効化（enrollment作成）
      const response = await fetch(`${process.env.CLERK_API_URL}/v1/users/${userId}/enrollments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}`,
        },
        body: JSON.stringify({ strategy: "totp" }),
      });
      const data = await response.json();
      return NextResponse.json({ qrCode: data.qrCode });
    } else if (action === "disable") {
      // 2FAを無効化（enrollment削除）
      await fetch(`${process.env.CLERK_API_URL}/v1/users/${userId}/enrollments`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}`,
        },
      });
      return NextResponse.json({ message: "2FA disabled successfully" });
    }
      // 認証コードの検証
      // 認証コードの検証
    if (!code) {
      return new NextResponse("Verification code is required", { status: 400 });
    }
    const response = await fetch(`${process.env.CLERK_API_URL}/v1/users/${userId}/enrollments/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}`,
      },
      body: JSON.stringify({ code }),
    });
    const data = await response.json();
    return NextResponse.json({ valid: data.valid });
    
  } catch (error) {
    console.error("[2FA_POST]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 