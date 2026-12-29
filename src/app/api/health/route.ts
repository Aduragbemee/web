import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { coreApi } from "@/lib/core-api";

export const dynamic = "force-dynamic";

export async function GET() {
  let coreApiStatus = "unreachable";
  try {
    const res = await coreApi.health();
    coreApiStatus = res.data?.status || "ok";
  } catch {
    coreApiStatus = "unreachable";
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json(
      {
        status: "ok",
        service: "aduragbemeee-web",
        core_api: coreApiStatus,
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Healthcheck failed:", err);
    return NextResponse.json(
      { status: "error", core_api: coreApiStatus, message: "Database unreachable" },
      { status: 503 }
    );
  }
}
