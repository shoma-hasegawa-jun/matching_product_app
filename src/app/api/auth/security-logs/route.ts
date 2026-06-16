import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { clerkClient } from "@clerk/nextjs/server";

// セキュリティログの種類
export type SecurityLogType = 
  | "login" 
  | "logout" 
  | "password_change" 
  | "2fa_enable" 
  | "2fa_disable" 
  | "suspicious_activity";

// セキュリティログの型定義
export interface SecurityLog {
  id: string;
  type: SecurityLogType;
  timestamp: string;
  ipAddress: string;
  userAgent: string;
  status: "success" | "failure";
  details?: string;
}

// Clerkの監査ログの型定義
interface ClerkAuditLog {
  id: string;
  action: string;
  createdAt: string;
  ipAddress?: string;
  userAgent?: string;
  status: "succeeded" | "failed";
  details?: string;
}

export async function GET(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // 検索パラメータの取得
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") as SecurityLogType | null;
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const status = searchParams.get("status") as "success" | "failure" | null;

    // セキュリティログの取得
    const response = await fetch(
      `${process.env.CLERK_API_URL}/users/${userId}/audit_logs`,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to fetch security logs");
    }

    const { data: logs } = await response.json() as { data: ClerkAuditLog[] };

    // ログのフィルタリング
    let filteredLogs = logs.map((log: ClerkAuditLog) => ({
      id: log.id,
      type: mapLogType(log.action),
      timestamp: log.createdAt,
      ipAddress: log.ipAddress || "不明",
      userAgent: log.userAgent || "不明",
      status: log.status === "succeeded" ? "success" : "failure",
      details: log.details || undefined,
    }));

    // タイプでフィルタリング
    if (type) {
      filteredLogs = filteredLogs.filter((log) => log.type === type);
    }

    // ステータスでフィルタリング
    if (status) {
      filteredLogs = filteredLogs.filter((log) => log.status === status);
    }

    // 日付でフィルタリング
    if (startDate) {
      const start = new Date(startDate);
      filteredLogs = filteredLogs.filter((log) => new Date(log.timestamp) >= start);
    }
    if (endDate) {
      const end = new Date(endDate);
      filteredLogs = filteredLogs.filter((log) => new Date(log.timestamp) <= end);
    }

    return NextResponse.json(filteredLogs);
  } catch (error) {
    console.error("[SECURITY_LOGS]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
}

// Clerkのログタイプをセキュリティログタイプにマッピング
function mapLogType(action: string): SecurityLogType {
  switch (action) {
    case "user.sign_in":
      return "login";
    case "user.sign_out":
      return "logout";
    case "user.password_change":
      return "password_change";
    case "user.2fa_enable":
      return "2fa_enable";
    case "user.2fa_disable":
      return "2fa_disable";
    default:
      return "suspicious_activity";
  }
} 