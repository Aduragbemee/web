import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { PrintInvoiceButton } from "./PrintInvoiceButton";

function formatMoney(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: currency || "NGN",
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

function formatDate(date: Date | null | undefined) {
  if (!date) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function statusBadgeClasses(status: string) {
  switch (status.toUpperCase()) {
    case "PAID":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30 print:bg-emerald-50 print:text-emerald-800 print:border-emerald-300";
    case "OVERDUE":
      return "bg-clementine/15 text-clementine border-clementine/35 print:bg-orange-50 print:text-orange-800 print:border-orange-300";
    case "CANCELLED":
      return "bg-red-500/15 text-red-300 border-red-500/30 print:bg-red-50 print:text-red-800 print:border-red-300";
    default:
      return "bg-lemon/15 text-lemon border-lemon/30 print:bg-amber-50 print:text-amber-800 print:border-amber-300";
  }
}

export default async function RetainerInvoicePrintPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAdmin();
  if (!session) {
    redirect("/admin/login");
  }

  const { id } = await params;

  const invoice = await prisma.retainerInvoice.findUnique({
    where: { id },
    include: { subscription: true },
  });

  if (!invoice) {
    notFound();
  }

  const clientName = invoice.subscription?.clientName || "Aduragbemeee";
  const planName =
    invoice.subscription?.planName || "Enterprise Digital Retainer";

  return (
    <div className="space-y-6 print:space-y-0">
      {/* Top Action Bar (hidden when printing) */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <Link
          href="/admin/retainer"
          className="inline-flex items-center gap-2 rounded-md border border-bone/15 bg-surface px-3.5 py-2 text-xs font-medium text-bone hover:border-clementine transition"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-clementine" />
          Back to Retainer
        </Link>

        <PrintInvoiceButton />
      </div>

      {/* Printable Official Invoice Document */}
      <article className="mx-auto max-w-3xl rounded-2xl border border-bone/15 bg-surface p-8 sm:p-12 text-bone shadow-xl print:max-w-none print:rounded-none print:border-0 print:bg-white print:p-0 print:text-black print:shadow-none">
        {/* Header */}
        <header className="flex flex-wrap items-start justify-between gap-6 border-b border-bone/15 pb-8 print:border-neutral-300">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.24em] text-clementine print:text-neutral-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Official Invoice
            </p>
            <h1 className="mt-2 font-editorial text-3xl sm:text-4xl text-bone print:text-black">
              0906 Technologies
            </h1>
            <p className="mt-1 text-xs text-bone-muted print:text-neutral-600">
              Digital Engineering, Cloud Infrastructure &amp; Retainer Services
            </p>
          </div>

          <div className="text-left sm:text-right space-y-2">
            <span
              className={`inline-flex rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] ${statusBadgeClasses(
                invoice.status
              )}`}
            >
              {invoice.status}
            </span>
            <p className="font-mono text-sm font-semibold text-bone print:text-black">
              {invoice.invoiceNumber}
            </p>
          </div>
        </header>

        {/* Parties & Dates */}
        <section className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="space-y-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-bone-muted print:text-neutral-500">
                Billed To (Client)
              </p>
              <p className="mt-1 text-base font-semibold text-bone print:text-black">
                {clientName}
              </p>
              <p className="text-xs text-bone-muted print:text-neutral-600">
                {planName}
              </p>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-bone-muted print:text-neutral-500">
                Service Provider
              </p>
              <p className="mt-1 text-sm font-semibold text-bone print:text-black">
                0906 Technologies
              </p>
              <p className="text-xs text-bone-muted print:text-neutral-600">
                billing@0906technologies.com
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-bone/12 bg-ink p-5 space-y-2.5 text-xs print:border-neutral-300 print:bg-neutral-50">
            <div className="flex items-center justify-between gap-4">
              <span className="text-bone-muted print:text-neutral-600">
                Invoice Number
              </span>
              <span className="font-mono font-semibold text-bone print:text-black">
                {invoice.invoiceNumber}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-bone-muted print:text-neutral-600">
                Issue Date
              </span>
              <span className="font-medium text-bone print:text-black">
                {formatDate(invoice.createdAt)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-bone-muted print:text-neutral-600">
                Due Date
              </span>
              <span className="font-medium text-bone print:text-black">
                {formatDate(invoice.dueDate)}
              </span>
            </div>
            {invoice.paidAt && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-bone-muted print:text-neutral-600">
                  Paid Date
                </span>
                <span className="font-medium text-emerald-300 print:text-emerald-800">
                  {formatDate(invoice.paidAt)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between gap-4 border-t border-bone/10 pt-2.5 print:border-neutral-200">
              <span className="text-bone-muted print:text-neutral-600">
                Payment Reference
              </span>
              <span className="font-mono text-bone print:text-black">
                {invoice.paymentRef || invoice.invoiceNumber}
              </span>
            </div>
            {invoice.paymentMethod && (
              <div className="flex items-center justify-between gap-4">
                <span className="text-bone-muted print:text-neutral-600">
                  Payment Method
                </span>
                <span className="font-medium text-bone print:text-black">
                  {invoice.paymentMethod}
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Line Item Table */}
        <section className="mt-8">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-y border-bone/15 text-[10px] font-semibold uppercase tracking-[0.18em] text-bone-muted print:border-neutral-300 print:text-neutral-600">
                <th className="py-3 pr-4">Description</th>
                <th className="py-3 px-4 text-center">Currency</th>
                <th className="py-3 pl-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-bone/10 print:divide-neutral-200">
              <tr>
                <td className="py-5 pr-4">
                  <p className="text-sm font-semibold text-bone print:text-black">
                    {invoice.title}
                  </p>
                  <p className="mt-1 text-xs text-bone-muted print:text-neutral-600">
                    {planName} — Managed SLA, hosting, security &amp; feature
                    maintenance.
                  </p>
                  {invoice.notes && (
                    <p className="mt-2 text-xs italic text-bone-muted print:text-neutral-600">
                      Note: {invoice.notes}
                    </p>
                  )}
                </td>
                <td className="py-5 px-4 text-center font-mono text-bone-muted print:text-neutral-700">
                  {invoice.currency}
                </td>
                <td className="py-5 pl-4 text-right font-semibold text-bone print:text-black">
                  {formatMoney(invoice.amount, invoice.currency)}
                </td>
              </tr>
            </tbody>
          </table>

          {/* Totals */}
          <div className="mt-6 flex justify-end">
            <div className="w-full max-w-xs space-y-2 border-t border-bone/15 pt-4 text-xs print:border-neutral-300">
              <div className="flex items-center justify-between text-bone-muted print:text-neutral-600">
                <span>Subtotal</span>
                <span>{formatMoney(invoice.amount, invoice.currency)}</span>
              </div>
              <div className="flex items-center justify-between text-base font-semibold text-bone pt-2 border-t border-bone/10 print:border-neutral-200 print:text-black">
                <span>
                  {invoice.status === "PAID" ? "Total Paid" : "Total Due"}
                </span>
                <span className="font-editorial text-xl text-lemon print:text-black">
                  {formatMoney(invoice.amount, invoice.currency)}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Settlement Footer */}
        <footer className="mt-10 border-t border-bone/15 pt-6 text-xs text-bone-muted print:border-neutral-300 print:text-neutral-600">
          <p className="font-semibold text-bone print:text-black">
            Bank Transfer Settlement Details (NGN)
          </p>
          <p className="mt-1">
            Providus Bank · Account Name: 0906 Technologies Ltd · Account
            Number: <span className="font-mono">1304906090</span> · Reference:{" "}
            <span className="font-mono">{invoice.invoiceNumber}</span>
          </p>
          <p className="mt-3 text-[11px]">
            Thank you for partnering with 0906 Technologies. For billing
            inquiries, please contact your dedicated account manager.
          </p>
        </footer>
      </article>
    </div>
  );
}
