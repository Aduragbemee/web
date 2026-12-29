import { prisma } from "@/lib/prisma";
import type { AdminSession } from "@/lib/auth";

export async function logAudit(
  session: AdminSession,
  action: string,
  entityType: string,
  summary: string,
  entityId?: string
) {
  try {
    await prisma.auditLog.create({
      data: {
        actorEmail: session.email,
        actorRole: session.role,
        action,
        entityType,
        entityId,
        summary,
      },
    });
  } catch (err) {
    console.error("Failed to write audit log:", err);
  }
}
