import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { clerkClient } from "@clerk/nextjs/server";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { enabled } = await req.json();

    // ユーザーのメタデータを更新して通知設定を保存
    await (await clerkClient()).users.updateUser(userId, {
      unsafeMetadata: {
        securityLogNotifications: enabled,
      },
    });

    return new NextResponse(JSON.stringify({ success: true }), {
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("[SECURITY_LOGS_NOTIFICATIONS]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 