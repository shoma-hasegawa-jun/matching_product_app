import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // 2要素認証の無効化
    const response = await fetch(`${process.env.CLERK_API_URL}/users/${userId}/two_factor_enrollment`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to disable 2FA");
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Error disabling 2FA:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
} 