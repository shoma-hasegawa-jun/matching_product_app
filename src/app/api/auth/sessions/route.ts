import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { clerkClient } from "@clerk/nextjs/server";
import UAParser from "ua-parser-js";

// セッションの有効期限（24時間）
const SESSION_EXPIRY = 24 * 60 * 60 * 1000;

// 不審なセッションを検出する関数
function isSuspiciousSession(session: any, currentSessionId: string) {
  // 現在のセッション以外で、最終アクティブから24時間以上経過している場合
  if (session.id !== currentSessionId) {
    const lastActive = new Date(session.lastActiveAt).getTime();
    const now = Date.now();
    return now - lastActive > SESSION_EXPIRY;
  }
  return false;
}

export async function GET(req: Request) {
  try {
    const { userId, sessionId } = await auth();
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const sessions = await (await clerkClient()).sessions.getSessionList();
    const userSessions = sessions.data.filter((session) => session.userId === userId);

    // リクエストヘッダーからユーザーエージェントを取得
    const userAgent = req.headers.get("user-agent") || "";
    const parser = new (UAParser as any)(userAgent);
    const deviceInfo = parser.getDevice();
    const browserInfo = parser.getBrowser();
    const osInfo = parser.getOS();

    const formattedSessions = userSessions.map((session) => {
      const isSuspicious = isSuspiciousSession(session, sessionId);
      return {
        id: session.id,
        device: session.id === sessionId ? (deviceInfo.model || deviceInfo.type || "不明") : "不明",
        browser: session.id === sessionId ? `${browserInfo.name || "不明"} ${browserInfo.version || ""}` : "不明",
        os: session.id === sessionId ? `${osInfo.name || "不明"} ${osInfo.version || ""}` : "不明",
        lastActive: session.lastActiveAt,
        current: session.id === sessionId,
        isSuspicious,
        expiresAt: new Date(new Date(session.lastActiveAt).getTime() + SESSION_EXPIRY).toISOString(),
      };
    });

    return NextResponse.json(formattedSessions);
  } catch (error) {
    console.error("[SESSIONS]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

// セッションを終了するエンドポイント
export async function DELETE(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");

    if (!sessionId) {
      return new NextResponse("Session ID is required", { status: 400 });
    }

    await (await clerkClient()).sessions.revokeSession(sessionId);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("[SESSIONS_DELETE]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 