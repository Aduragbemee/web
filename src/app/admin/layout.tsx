import React from "react";
import { getAdminSession, getEffectiveRole } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminFooter } from "@/components/admin/AdminFooter";
import { SessionIdleGuard } from "@/components/admin/SessionIdleGuard";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();

  // Login & setup-password pages render without sidebar
  if (!session) {
    return <>{children}</>;
  }

  const effectiveRole = await getEffectiveRole(session);

  return (
    <div className="min-h-screen bg-ink-deep text-bone flex flex-col lg:flex-row">
      <SessionIdleGuard />
      <AdminSidebar
        user={session}
        realRole={session.role}
        effectiveRole={effectiveRole}
      />
      <main className="flex-1 min-w-0 flex flex-col justify-between">
        <div className="mx-auto max-w-7xl w-full px-5 py-7 sm:px-8 lg:px-10 lg:py-9">
          {children}
        </div>
        <AdminFooter />
      </main>
    </div>
  );
}
