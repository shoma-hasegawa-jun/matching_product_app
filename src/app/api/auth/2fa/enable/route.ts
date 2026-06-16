import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const session = await auth();
    const userId = session?.userId;

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // 2要素認証の有効化プロセスを開始
    const response = await fetch(`${process.env.CLERK_API_URL}/users/${userId}/two_factor_enrollment`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to enable 2FA");
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error enabling 2FA:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
} 