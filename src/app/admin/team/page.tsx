"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  UserPlus,
  KeyRound,
  UserCheck,
  UserX,
  Check,
  X,
} from "lucide-react";

type AdminRole = "AGENCY_ADMIN" | "ARTIST_MANAGER";

interface TeamMember {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

interface PendingAccessRequest {
  id: string;
  fullName: string;
  email: string;
  requestedRole: AdminRole;
  note: string | null;
  createdAt: string;
}

function formatDate(iso: string | null) {
  if (!iso) return "Never";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function AdminTeamPage() {
  const [users, setUsers] = useState<TeamMember[]>([]);
  const [pendingRequests, setPendingRequests] = useState<PendingAccessRequest[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  // Create form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AdminRole>("ARTIST_MANAGER");
  const [creating, setCreating] = useState(false);

  // Inline password reset state
  const [resettingId, setResettingId] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadTeam = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/team", { cache: "no-store" });
      if (res.status === 403 || res.status === 401) {
        setForbidden(true);
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to load team directory.");
        return;
      }
      setUsers(data.users || []);
      setPendingRequests(data.pendingRequests || []);
      setCurrentUserId(data.currentUserId || "");
    } catch {
      setError("Network error while loading team directory.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTeam();
  }, [loadTeam]);

  async function handleReviewRequest(
    reqItem: PendingAccessRequest,
    action: "APPROVE_REQUEST" | "DECLINE_REQUEST"
  ) {
    setBusyId(reqItem.id);
    setError("");
    setFeedback("");
    try {
      const res = await fetch("/api/admin/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, requestId: reqItem.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to process access request.");
        return;
      }
      setPendingRequests((prev) => prev.filter((r) => r.id !== reqItem.id));
      if (action === "APPROVE_REQUEST" && data.user) {
        setUsers((prev) => [
          data.user,
          ...prev.filter((u) => u.id !== data.user.id),
        ]);
        setFeedback(
          `Approved ${reqItem.fullName} (${reqItem.email}). Temporary password: ${data.tempPassword} (also emailed automatically).`
        );
      } else {
        setFeedback(`Declined access request from ${reqItem.fullName}.`);
      }
    } catch {
      setError("Network error while processing request.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError("");
    setFeedback("");
    try {
      const res = await fetch("/api/admin/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not create account.");
        return;
      }
      setUsers((prev) => [data.user, ...prev]);
      setName("");
      setEmail("");
      setPassword("");
      setRole("ARTIST_MANAGER");
      setFeedback(`Account created for ${data.user.name}.`);
    } catch {
      setError("Network error while creating account.");
    } finally {
      setCreating(false);
    }
  }

  async function handleToggleActive(member: TeamMember) {
    setBusyId(member.id);
    setError("");
    setFeedback("");
    try {
      const res = await fetch("/api/admin/team", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: member.id, isActive: !member.isActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not update account status.");
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === member.id ? data.user : u))
      );
      setFeedback(
        `${member.name} has been ${data.user.isActive ? "reactivated" : "suspended"}.`
      );
    } catch {
      setError("Network error while updating account status.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleRoleChange(member: TeamMember, nextRole: AdminRole) {
    if (nextRole === member.role) return;
    setBusyId(member.id);
    setError("");
    setFeedback("");
    try {
      const res = await fetch("/api/admin/team", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: member.id, role: nextRole }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not update role.");
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === member.id ? data.user : u))
      );
      setFeedback(`Updated role for ${member.name}.`);
    } catch {
      setError("Network error while updating role.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleResetPassword(member: TeamMember) {
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    setBusyId(member.id);
    setError("");
    setFeedback("");
    try {
      const res = await fetch("/api/admin/team", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: member.id, password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not reset password.");
        return;
      }
      setResettingId(null);
      setNewPassword("");
      setFeedback(`Password reset for ${member.name}.`);
    } catch {
      setError("Network error while resetting password.");
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <p className="text-[11px] uppercase tracking-[0.26em] text-clementine">
          0906 Technologies · Access Control
        </p>
        <h1 className="font-editorial text-3xl text-bone">Team &amp; Access</h1>
        <p className="text-sm text-bone-muted">Loading access directory...</p>
      </div>
    );
  }

  if (forbidden) {
    return (
      <div className="max-w-lg mx-auto mt-16 bg-ink-surface gold-border p-8 sm:p-10 text-center">
        <div className="w-12 h-12 rounded-full bg-clementine/15 border border-clementine/40 flex items-center justify-center mx-auto mb-5">
          <ShieldAlert className="w-6 h-6 text-clementine" />
        </div>
        <p className="text-[10px] uppercase tracking-[0.26em] text-clementine">
          Restricted Directory
        </p>
        <h1 className="mt-2 font-editorial text-2xl sm:text-3xl text-bone">
          0906 Technologies Super Admin Access Required
        </h1>
        <p className="mt-3 text-sm text-bone-muted leading-relaxed">
          Team provisioning, role assignments, and credential resets are
          restricted to authorized 0906 Technologies Super Administrators.
        </p>
      </div>
    );
  }

  const activeCount = users.filter((u) => u.isActive).length;
  const superAdminCount = users.filter((u) => u.role === "AGENCY_ADMIN").length;
  const artistAdminCount = users.filter(
    (u) => u.role === "ARTIST_MANAGER"
  ).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-bone/12 pb-6">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.26em] text-clementine">
            <ShieldCheck className="w-3.5 h-3.5" />
            0906 Technologies · Access Control
          </p>
          <h1 className="mt-2 font-editorial text-3xl sm:text-4xl text-bone">
            Team &amp; Access Directory
          </h1>
          <p className="mt-1.5 text-sm text-bone-muted">
            Manage Super Admin and Artist Admin console accounts, roles, and
            credentials.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-ink-surface gold-border px-4 py-2.5">
            <p className="text-lg font-semibold text-bone">{activeCount}</p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-bone-muted">
              Active
            </p>
          </div>
          <div className="bg-ink-surface gold-border px-4 py-2.5">
            <p className="text-lg font-semibold text-clementine">
              {superAdminCount}
            </p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-bone-muted">
              Super Admin
            </p>
          </div>
          <div className="bg-ink-surface gold-border px-4 py-2.5">
            <p className="text-lg font-semibold text-bone">
              {artistAdminCount}
            </p>
            <p className="text-[10px] uppercase tracking-[0.18em] text-bone-muted">
              Artist Admin
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-400">
          {error}
        </div>
      )}
      {feedback && (
        <div className="border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-400">
          {feedback}
        </div>
      )}

      {/* Pending Access Requests Queue */}
      {pendingRequests.length > 0 && (
        <section className="bg-ink-surface border border-clementine/35 p-6 rounded-lg space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-clementine font-semibold">
                Action Required · {pendingRequests.length} Pending
              </p>
              <h2 className="mt-1 font-editorial text-2xl text-bone">
                Pending Access Requests
              </h2>
            </div>
          </div>

          <div className="divide-y divide-bone/10">
            {pendingRequests.map((reqItem) => (
              <div
                key={reqItem.id}
                className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-bone">
                      {reqItem.fullName}
                    </span>
                    <span className="text-xs text-bone-muted">
                      ({reqItem.email})
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.16em] px-2 py-0.5 rounded bg-clementine/15 text-clementine">
                      {reqItem.requestedRole === "AGENCY_ADMIN"
                        ? "0906 Super Admin"
                        : "Artist Team"}
                    </span>
                  </div>
                  {reqItem.note && (
                    <p className="text-xs text-bone-muted">
                      &ldquo;{reqItem.note}&rdquo;
                    </p>
                  )}
                  <p className="text-[11px] text-bone-muted/70">
                    Requested {formatDate(reqItem.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busyId === reqItem.id}
                    onClick={() =>
                      handleReviewRequest(reqItem, "APPROVE_REQUEST")
                    }
                    className="inline-flex items-center gap-1.5 rounded-md bg-clementine text-ink px-3.5 py-2 text-[11px] uppercase tracking-[0.16em] font-semibold hover:bg-glow transition cursor-pointer disabled:opacity-50"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Approve &amp; Send Login
                  </button>
                  <button
                    type="button"
                    disabled={busyId === reqItem.id}
                    onClick={() =>
                      handleReviewRequest(reqItem, "DECLINE_REQUEST")
                    }
                    className="inline-flex items-center gap-1.5 rounded-md border border-bone/20 px-3.5 py-2 text-[11px] uppercase tracking-[0.16em] text-bone-muted hover:text-red-400 hover:border-red-400/40 transition cursor-pointer disabled:opacity-50"
                  >
                    <X className="w-3.5 h-3.5" />
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Create Account Form */}
      <section className="bg-ink-surface gold-border p-6">
        <div className="flex items-center gap-2 mb-5">
          <UserPlus className="w-4 h-4 text-clementine" />
          <h2 className="text-xs uppercase tracking-[0.22em] text-bone font-semibold">
            Provision New Account
          </h2>
        </div>

        <form
          onSubmit={handleCreate}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end"
        >
          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] text-bone-muted mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Tolu Adeyemi"
              className="w-full bg-ink-deep border border-bone/12 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] text-bone-muted mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="team@aduragbemeesings.com"
              className="w-full bg-ink-deep border border-bone/12 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] text-bone-muted mb-1.5">
              Password (min 8)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-ink-deep border border-bone/12 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.2em] text-bone-muted mb-1.5">
              Access Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as AdminRole)}
              className="w-full bg-ink-deep border border-bone/12 px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-clementine"
            >
              <option value="ARTIST_MANAGER">Artist Admin</option>
              <option value="AGENCY_ADMIN">0906 Super Admin</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={creating}
            className="w-full py-2.5 px-4 bg-clementine text-ink text-xs uppercase tracking-[0.2em] font-semibold hover:bg-glow transition cursor-pointer disabled:opacity-50"
          >
            {creating ? "Creating..." : "Create Account"}
          </button>
        </form>
      </section>

      {/* Directory List */}
      <section className="bg-ink-surface gold-border overflow-hidden">
        <div className="px-6 py-4 border-b border-bone/10 flex items-center justify-between">
          <h2 className="text-xs uppercase tracking-[0.22em] text-bone font-semibold">
            Authorized Accounts ({users.length})
          </h2>
        </div>

        <div className="divide-y divide-bone/10">
          {users.map((member) => {
            const isSelf = member.id === currentUserId;
            const isBusy = busyId === member.id;
            const isResetting = resettingId === member.id;

            return (
              <div
                key={member.id}
                className="p-5 sm:px-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p className="text-sm font-semibold text-bone truncate">
                      {member.name}
                    </p>
                    {isSelf && (
                      <span className="text-[10px] uppercase tracking-[0.16em] px-2 py-0.5 border border-bone/20 text-bone-muted">
                        You
                      </span>
                    )}
                    <span
                      className={`text-[10px] uppercase tracking-[0.16em] px-2.5 py-0.5 font-medium ${
                        member.role === "AGENCY_ADMIN"
                          ? "bg-clementine/15 text-clementine border border-clementine/35"
                          : "bg-bone/8 text-bone border border-bone/15"
                      }`}
                    >
                      {member.role === "AGENCY_ADMIN"
                        ? "0906 Super Admin"
                        : "Artist Admin"}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.16em] px-2.5 py-0.5 rounded-full font-medium ${
                        member.isActive
                          ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                          : "bg-red-500/15 text-red-400 border border-red-500/30"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          member.isActive ? "bg-emerald-400" : "bg-red-400"
                        }`}
                      />
                      {member.isActive ? "Active" : "Suspended"}
                    </span>
                  </div>

                  <p className="text-xs text-bone-muted">
                    {member.email} · Last login: {formatDate(member.lastLoginAt)}{" "}
                    · Added: {formatDate(member.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    aria-label={`Role for ${member.name}`}
                    value={member.role}
                    disabled={isBusy}
                    onChange={(e) =>
                      handleRoleChange(member, e.target.value as AdminRole)
                    }
                    className="bg-ink-deep border border-bone/12 px-3 py-1.5 text-xs text-bone focus:outline-none focus:border-clementine disabled:opacity-50"
                  >
                    <option value="AGENCY_ADMIN">0906 Super Admin</option>
                    <option value="ARTIST_MANAGER">Artist Admin</option>
                  </select>

                  {isResetting ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="password"
                        minLength={8}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="New password (8+)"
                        className="w-40 bg-ink-deep border border-clementine/60 px-2.5 py-1.5 text-xs text-bone focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleResetPassword(member)}
                        aria-label="Save new password"
                        className="p-1.5 bg-clementine text-ink hover:bg-glow transition cursor-pointer disabled:opacity-50"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setResettingId(null);
                          setNewPassword("");
                        }}
                        aria-label="Cancel password reset"
                        className="p-1.5 border border-bone/15 text-bone-muted hover:text-bone transition cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => {
                        setResettingId(member.id);
                        setNewPassword("");
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-bone/15 text-xs text-bone-muted hover:text-bone hover:border-bone/35 transition cursor-pointer disabled:opacity-50"
                    >
                      <KeyRound className="w-3.5 h-3.5" />
                      Reset Password
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isBusy || (isSelf && member.isActive)}
                    onClick={() => handleToggleActive(member)}
                    title={
                      isSelf && member.isActive
                        ? "You cannot suspend your own account"
                        : undefined
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      member.isActive
                        ? "border-red-500/35 text-red-400 hover:bg-red-500/10"
                        : "border-emerald-500/35 text-emerald-400 hover:bg-emerald-500/10"
                    }`}
                  >
                    {member.isActive ? (
                      <>
                        <UserX className="w-3.5 h-3.5" />
                        Suspend
                      </>
                    ) : (
                      <>
                        <UserCheck className="w-3.5 h-3.5" />
                        Reactivate
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
