import React from "react";
import { getAdminSession, getEffectiveRole } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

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
      <AdminSidebar
        user={session}
        realRole={session.role}
        effectiveRole={effectiveRole}
      />
      <main className="flex-1 min-w-0">
        <div className="mx-auto max-w-7xl px-5 py-7 sm:px-8 lg:px-10 lg:py-9">
          {children}
        </div>
      </main>
    </div>
  );
}
