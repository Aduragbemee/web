import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getEffectiveRole,
  requireAdmin,
  requireSuperAdmin,
} from "@/lib/auth";
import { logAudit } from "@/lib/audit";

const DEFAULT_FEATURE_FLAGS = JSON.stringify({
  emailMarketing: true,
  liveSupport: true,
  store: true,
  listeningParties: true,
});

async function getOrCreateSubscription() {
  const existing = await prisma.retainerSubscription.findUnique({
    where: { id: "singleton" },
  });
  if (existing) return existing;

  const renewalDate = new Date();
  renewalDate.setDate(renewalDate.getDate() + 30);

  return prisma.retainerSubscription.create({
    data: {
      id: "singleton",
      clientName: "Aduragbemeee",
      planName: "Enterprise Digital Retainer",
      tier: "FLAGSHIP",
      monthlyFee: 450000,
      currency: "NGN",
      status: "ACTIVE",
      billingCycle: "MONTHLY",
      renewalDate,
      slaTarget: "99.9% Uptime · 4hr Priority Response",
      featureFlags: DEFAULT_FEATURE_FLAGS,
    },
  });
}

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [subscription, invoices, maintenanceLogs, effectiveRole] =
    await Promise.all([
      getOrCreateSubscription(),
      prisma.retainerInvoice.findMany({
        where: { subscriptionId: "singleton" },
        orderBy: { createdAt: "desc" },
      }),
      prisma.maintenanceLog.findMany({
        orderBy: { performedAt: "desc" },
        take: 50,
      }),
      getEffectiveRole(session),
    ]);

  return NextResponse.json({
    subscription,
    invoices,
    maintenanceLogs,
    effectiveRole,
    realRole: session.role,
  });
}

export async function PATCH(req: Request) {
  const session = await requireSuperAdmin();
  if (!session) {
    return NextResponse.json(
      { error: "Forbidden: Agency Super Admin access required." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    await getOrCreateSubscription();

    const updateData: {
      planName?: string;
      tier?: string;
      monthlyFee?: number;
      currency?: string;
      status?: string;
      billingCycle?: string;
      renewalDate?: Date;
      slaTarget?: string;
      featureFlags?: string;
    } = {};

    if (typeof body.planName === "string" && body.planName.trim()) {
      updateData.planName = body.planName.trim();
    }
    if (typeof body.tier === "string" && body.tier.trim()) {
      updateData.tier = body.tier.trim();
    }
    if (body.monthlyFee !== undefined && !Number.isNaN(Number(body.monthlyFee))) {
      updateData.monthlyFee = Number(body.monthlyFee);
    }
    if (typeof body.currency === "string" && body.currency.trim()) {
      updateData.currency = body.currency.trim().toUpperCase();
    }
    if (typeof body.status === "string" && body.status.trim()) {
      updateData.status = body.status.trim().toUpperCase();
    }
    if (typeof body.billingCycle === "string" && body.billingCycle.trim()) {
      updateData.billingCycle = body.billingCycle.trim().toUpperCase();
    }
    if (body.renewalDate) {
      const parsedDate = new Date(body.renewalDate);
      if (!Number.isNaN(parsedDate.getTime())) {
        updateData.renewalDate = parsedDate;
      }
    }
    if (typeof body.slaTarget === "string" && body.slaTarget.trim()) {
      updateData.slaTarget = body.slaTarget.trim();
    }
    if (body.featureFlags !== undefined) {
      updateData.featureFlags =
        typeof body.featureFlags === "string"
          ? body.featureFlags
          : JSON.stringify(body.featureFlags);
    }

    const subscription = await prisma.retainerSubscription.update({
      where: { id: "singleton" },
      data: updateData,
    });

    await logAudit(
      session,
      "UPDATE",
      "RetainerSubscription",
      `Updated retainer subscription (${subscription.planName} · ${subscription.status})`,
      "singleton"
    );

    return NextResponse.json({ subscription });
  } catch (error) {
    console.error("PATCH /api/admin/retainer error:", error);
    return NextResponse.json(
      { error: "Failed to update retainer subscription." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const session = await requireSuperAdmin();
  if (!session) {
    return NextResponse.json(
      { error: "Forbidden: Agency Super Admin access required." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const action = typeof body.action === "string" ? body.action : "";

    await getOrCreateSubscription();

    if (action === "CREATE_INVOICE") {
      const title =
        typeof body.title === "string" && body.title.trim()
          ? body.title.trim()
          : "Monthly Digital Retainer";
      const amount = Number(body.amount);
      if (Number.isNaN(amount) || amount <= 0) {
        return NextResponse.json(
          { error: "Valid invoice amount is required." },
          { status: 400 }
        );
      }

      const currency =
        typeof body.currency === "string" && body.currency.trim()
          ? body.currency.trim().toUpperCase()
          : "NGN";

      const dueDate = body.dueDate
        ? new Date(body.dueDate)
        : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

      const now = new Date();
      const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
      const suffix = Math.floor(1000 + Math.random() * 9000);
      const invoiceNumber =
        typeof body.invoiceNumber === "string" && body.invoiceNumber.trim()
          ? body.invoiceNumber.trim()
          : `INV-0906-${ym}-${suffix}`;

      const invoice = await prisma.retainerInvoice.create({
        data: {
          invoiceNumber,
          subscriptionId: "singleton",
          title,
          amount,
          currency,
          status:
            typeof body.status === "string" && body.status.trim()
              ? body.status.trim().toUpperCase()
              : "SENT",
          dueDate,
          notes: typeof body.notes === "string" ? body.notes.trim() || null : null,
        },
      });

      await logAudit(
        session,
        "CREATE",
        "RetainerInvoice",
        `Issued invoice ${invoice.invoiceNumber} (${invoice.currency} ${invoice.amount.toLocaleString()})`,
        invoice.id
      );

      return NextResponse.json({ invoice }, { status: 201 });
    }

    if (action === "UPDATE_INVOICE_STATUS") {
      const invoiceId = typeof body.invoiceId === "string" ? body.invoiceId : "";
      const status =
        typeof body.status === "string" ? body.status.trim().toUpperCase() : "";

      if (!invoiceId || !["SENT", "PAID", "OVERDUE", "CANCELLED"].includes(status)) {
        return NextResponse.json(
          { error: "Valid invoiceId and status are required." },
          { status: 400 }
        );
      }

      const invoice = await prisma.retainerInvoice.update({
        where: { id: invoiceId },
        data: {
          status,
          paidAt: status === "PAID" ? new Date() : null,
          paymentMethod:
            typeof body.paymentMethod === "string"
              ? body.paymentMethod.trim() || null
              : undefined,
          paymentRef:
            typeof body.paymentRef === "string"
              ? body.paymentRef.trim() || null
              : undefined,
        },
      });

      await logAudit(
        session,
        "UPDATE",
        "RetainerInvoice",
        `Marked invoice ${invoice.invoiceNumber} as ${status}`,
        invoice.id
      );

      return NextResponse.json({ invoice });
    }

    if (action === "ADD_MAINTENANCE_LOG") {
      const title = typeof body.title === "string" ? body.title.trim() : "";
      const summary = typeof body.summary === "string" ? body.summary.trim() : "";
      if (!title || !summary) {
        return NextResponse.json(
          { error: "Title and summary are required for maintenance logs." },
          { status: 400 }
        );
      }

      const category =
        typeof body.category === "string" && body.category.trim()
          ? body.category.trim().toUpperCase()
          : "INFRASTRUCTURE";
      const status =
        typeof body.status === "string" && body.status.trim()
          ? body.status.trim().toUpperCase()
          : "COMPLETED";
      const performedBy =
        typeof body.performedBy === "string" && body.performedBy.trim()
          ? body.performedBy.trim()
          : session.name;

      const maintenanceLog = await prisma.maintenanceLog.create({
        data: {
          title,
          category,
          status,
          performedBy,
          summary,
        },
      });

      await logAudit(
        session,
        "CREATE",
        "MaintenanceLog",
        `Logged SLA maintenance item: ${maintenanceLog.title} (${maintenanceLog.category})`,
        maintenanceLog.id
      );

      return NextResponse.json({ maintenanceLog }, { status: 201 });
    }

    return NextResponse.json(
      { error: `Unsupported action: ${action}` },
      { status: 400 }
    );
  } catch (error) {
    console.error("POST /api/admin/retainer error:", error);
    return NextResponse.json(
      { error: "Failed to process retainer action." },
      { status: 500 }
    );
  }
}
