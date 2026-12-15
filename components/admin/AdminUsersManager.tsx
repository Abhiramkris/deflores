"use client";

import { useCallback, useEffect, useState } from "react";

interface AdminUserRow {
  id: number;
  email: string;
  name?: string | null;
  role: "super_admin" | "admin";
  hasPassword: boolean;
  createdAt: string;
}

interface CurrentUser {
  email: string;
  role: "super_admin" | "admin";
  isSuperAdmin: boolean;
}

interface Props {
  showNotification: (msg: string, err?: boolean) => void;
}

export default function AdminUsersManager({ showNotification }: Props) {
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [newEmail, setNewEmail] = useState("");
  const [newName, setNewName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (res.ok && data.success) {
        setUsers(data.users || []);
        setCurrentUser(data.currentUser || null);
      } else {
        showNotification(data.error || "Failed to load admin users", true);
      }
    } catch {
      showNotification("Network error loading admin users", true);
    } finally {
      setLoading(false);
    }
  }, [showNotification]);

  useEffect(() => {
    let ignore = false;
    async function init() {
      try {
        const res = await fetch("/api/admin/users");
        const data = await res.json();
        if (ignore) return;
        if (res.ok && data.success) {
          setUsers(data.users || []);
          setCurrentUser(data.currentUser || null);
        } else {
          showNotification(data.error || "Failed to load admin users", true);
        }
      } catch {
        if (!ignore) showNotification("Network error loading admin users", true);
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    init();
    return () => {
      ignore = true;
    };
  }, [showNotification]);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: newEmail.trim(),
          name: newName.trim(),
          password: newPassword,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showNotification(data.message || "Admin user added.");
        setNewEmail("");
        setNewName("");
        setNewPassword("");
        loadUsers();
      } else {
        showNotification(data.error || "Failed to add user", true);
      }
    } catch {
      showNotification("Network error adding user", true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveUser = async (email: string) => {
    if (!window.confirm(`Remove admin access for ${email}?`)) return;
    try {
      const res = await fetch("/api/admin/users", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showNotification(data.message || "Admin user removed.");
        loadUsers();
      } else {
        showNotification(data.error || "Failed to remove user", true);
      }
    } catch {
      showNotification("Network error removing user", true);
    }
  };

  if (loading) {
    return (
      <div className="bg-white border border-zinc-200 rounded-xl p-10 text-center text-xs uppercase tracking-widest text-zinc-500">
        Loading Admin Accounts...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white border border-zinc-200 rounded-xl p-6 md:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400 block">
            Access Control
          </span>
          <h2 className="text-xl md:text-2xl font-serif text-zinc-950 font-normal">
            Admin Users &amp; Super Admins
          </h2>
          <p className="text-xs text-zinc-500 mt-1">
            Signed in as <strong>{currentUser?.email}</strong> ({currentUser?.isSuperAdmin ? "Super Admin" : "Admin"}). Only Super Admins can add or remove users.
          </p>
        </div>
      </div>

      {currentUser?.isSuperAdmin && (
        <form
          onSubmit={handleAddUser}
          className="bg-white border border-zinc-200 rounded-xl p-6 md:p-8 space-y-5"
        >
          <div>
            <h3 className="text-base font-serif text-zinc-950">Add New Admin User</h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Leave password blank to automatically email a password-setup link via Resend.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="stylist@deflorescouture.com"
                className="w-full border border-zinc-300 rounded-lg px-3 py-2.5 text-xs text-zinc-950"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Atelier Manager"
                className="w-full border border-zinc-300 rounded-lg px-3 py-2.5 text-xs text-zinc-950"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-1.5">
                Initial Password (Optional)
              </label>
              <input
                type="password"
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 chars or leave empty"
                className="w-full border border-zinc-300 rounded-lg px-3 py-2.5 text-xs text-zinc-950"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 bg-zinc-950 hover:bg-coral text-white text-xs uppercase tracking-widest font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          >
            {submitting ? "Adding User..." : "Add Admin User"}
          </button>
        </form>
      )}

      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-zinc-50 border-b border-zinc-200 text-[10px] uppercase tracking-widest text-zinc-500">
            <tr>
              <th className="py-3.5 px-5">Email</th>
              <th className="py-3.5 px-5">Name</th>
              <th className="py-3.5 px-5">Role</th>
              <th className="py-3.5 px-5">Password Status</th>
              <th className="py-3.5 px-5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-zinc-50/60">
                <td className="py-3.5 px-5 font-medium text-zinc-950">{u.email}</td>
                <td className="py-3.5 px-5 text-zinc-600">{u.name || "—"}</td>
                <td className="py-3.5 px-5">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest ${
                      u.role === "super_admin"
                        ? "bg-coral/15 text-coral"
                        : "bg-zinc-100 text-zinc-700"
                    }`}
                  >
                    {u.role === "super_admin" ? "Super Admin" : "Admin"}
                  </span>
                </td>
                <td className="py-3.5 px-5 text-zinc-500">
                  {u.hasPassword ? "Password Set" : "Pending Setup"}
                </td>
                <td className="py-3.5 px-5 text-right">
                  {currentUser?.isSuperAdmin && u.role !== "super_admin" ? (
                    <button
                      type="button"
                      onClick={() => handleRemoveUser(u.email)}
                      className="text-[10px] uppercase tracking-wider font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      Remove
                    </button>
                  ) : (
                    <span className="text-[10px] uppercase tracking-wider text-zinc-400">
                      Protected
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
