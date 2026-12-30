import React from "react";
import { getAdminSession, getEffectiveRole } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();

  // Login page renders without sidebar
  if (!session) {
    return <>{children}</>;
  }

  const effectiveRole = await getEffectiveRole(session);

  return (
    <div className="min-h-screen bg-ink-deep text-bone flex flex-col lg:flex-row">
      <AdminSidebar
        user={session}
        realRole={session.role}
        effectiveRole={effectiveRole}
      />
      <div className="flex-1 p-6 sm:p-10 max-w-6xl w-full">{children}</div>
    </div>
  );
}
