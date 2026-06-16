import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { Parser } from "json2csv";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session.userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { format, logs } = await req.json();

    if (format === "csv") {
      const fields = ["date", "action", "ipAddress", "device", "status"];
      const json2csvParser = new Parser({ fields });
      const csv = json2csvParser.parse(logs);

      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="security-logs-${new Date().toISOString().split("T")[0]}.csv"`,
        },
      });
    } else if (format === "json") {
      return new NextResponse(JSON.stringify(logs, null, 2), {
        headers: {
          "Content-Type": "application/json",
          "Content-Disposition": `attachment; filename="security-logs-${new Date().toISOString().split("T")[0]}.json"`,
        },
      });
    }

    return new NextResponse("Invalid format", { status: 400 });
  } catch (error) {
    console.error("[SECURITY_LOGS_EXPORT]", error);
    return new NextResponse("Internal Error", { status: 500 });
  }
} 