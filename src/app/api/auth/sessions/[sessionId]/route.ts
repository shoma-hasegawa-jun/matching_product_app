import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { clerkClient } from "@clerk/nextjs/server";

export async function DELETE(
  req: Request,
  { params }: { params: { sessionId: string } }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const session = await (await clerkClient()).sessions.getSession(params.sessionId);
    if (session.userId !== userId) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    await (await clerkClient()).sessions.revokeSession(params.sessionId);

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("[SESSION_REVOKE]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 