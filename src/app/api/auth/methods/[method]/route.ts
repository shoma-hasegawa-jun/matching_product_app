import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function DELETE(
  request: Request,
  { params }: { params: { method: string } }
) {
  try {
    const session = await auth();
    const userId = session?.userId;

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const method = params.method;
    if (!["phone", "email"].includes(method)) {
      return new NextResponse("Invalid method", { status: 400 });
    }

    // 認証方法の削除
    const response = await fetch(
      `${process.env.CLERK_API_URL}/users/${userId}/${method === "phone" ? "phone_numbers" : "email_addresses"}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to delete ${method}`);
    }

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error(`Error deleting ${params.method}:`, error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
} 