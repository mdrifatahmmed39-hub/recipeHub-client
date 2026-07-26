'use client';
import { useState, useEffect } from "react";
import api from "../../../../lib/axios";
import { showToast, showConfirm } from "../../../../lib/sweetalert";
import { FiShield, FiShieldOff, FiAward } from "react-icons/fi";

export default function AdminUsersPage() {
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/admin/users")
      .then((r) => setUsers(r.data.users || []))
      .catch(() => showToast("Failed to load users", "error"))
      .finally(() => setLoading(false));
  }, []);

  const toggleBlock = async (id, blocked, name) => {
    const ok = await showConfirm(
      blocked ? `Unblock ${name}?` : `Block ${name}?`,
      blocked ? "This user will regain access." : "This user will lose access to all actions.",
      blocked ? "question" : "warning"
    );
    if (!ok) return;
    try {
      await api.put(`/api/admin/users/${id}/${blocked ? "unblock" : "block"}`, {});
      setUsers((prev) => prev.map((u) => u._id === id ? { ...u, isBlocked: !blocked } : u));
      showToast(blocked ? "User unblocked" : "User blocked", "success");
    } catch {
      showToast("Action failed", "error");
    }
  };

  return (
    <div className="w-full">
      <h1 className="text-4xl font-extrabold mb-2">Manage Users</h1>
      <p className="text-stone-500 mb-6">{users.length} total users</p>

      {loading ? (
        <div className="py-20 text-center">
          <div className="inline-block w-8 h-8 border-4 border-brand-dark border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          <div className="hidden md:block bg-white rounded-[2.5rem] overflow-hidden shadow-xl border border-stone-100">
            <table className="w-full text-sm">
              <thead className="bg-stone-50 text-stone-500 font-extrabold uppercase tracking-wider text-xs">
                <tr>
                  <th className="text-left px-6 py-4">User</th>
                  <th className="text-left px-6 py-4">Email</th>
                  <th className="text-left px-6 py-4">Role</th>
                  <th className="text-left px-6 py-4">Status</th>
                  <th className="text-left px-6 py-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={u.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name || "U")}&size=40&background=random`} alt={u.name} className="w-9 h-9 rounded-full object-cover shrink-0" />
                        <span className="font-bold">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-stone-500">{u.email}</td>
                    <td className="px-6 py-4">
                      {u.role === "admin" ? (
                        <span className="px-2 py-1 rounded-full bg-red-50 text-red-600 text-xs font-extrabold">Admin</span>
                      ) : u.isPremium ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-amber-50 text-amber-600 text-xs font-extrabold"><FiAward size={10} /> Premium</span>
                      ) : (
                        <span className="px-2 py-1 rounded-full bg-stone-100 text-stone-500 text-xs font-bold">Free</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-extrabold ${u.isBlocked ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"}`}>
                        {u.isBlocked ? "Blocked" : "Active"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {u.role !== "admin" && (
                        <button onClick={() => toggleBlock(u._id, u.isBlocked, u.name)}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-extrabold transition ${u.isBlocked ? "bg-green-500 text-white hover:bg-green-600" : "bg-red-500 text-white hover:bg-red-600"}`}>
                          {u.isBlocked ? <><FiShieldOff size={12} /> Unblock</> : <><FiShield size={12} /> Block</>}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden space-y-4">
            {users.map((u) => (
              <div key={u._id} className="bg-white rounded-2xl shadow-md border border-stone-100 p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <img src={u.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name || "U")}&size=40&background=random`} alt={u.name} className="w-10 h-10 rounded-full object-cover" />
                    <div>
                      <p className="font-extrabold text-sm">{u.name}</p>
                      <p className="text-xs text-stone-400 truncate max-w-[180px]">{u.email}</p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-extrabold ${u.isBlocked ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"}`}>
                    {u.isBlocked ? "Blocked" : "Active"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>
                    {u.role === "admin" ? (
                      <span className="px-2 py-1 rounded-full bg-red-50 text-red-600 text-xs font-extrabold">Admin</span>
                    ) : u.isPremium ? (
                      <span className="px-2 py-1 rounded-full bg-amber-50 text-amber-600 text-xs font-extrabold">Premium</span>
                    ) : (
                      <span className="px-2 py-1 rounded-full bg-stone-100 text-stone-500 text-xs font-bold">Free</span>
                    )}
                  </span>
                  {u.role !== "admin" && (
                    <button onClick={() => toggleBlock(u._id, u.isBlocked, u.name)}
                      className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-extrabold transition ${u.isBlocked ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}>
                      {u.isBlocked ? <><FiShieldOff size={12} /> Unblock</> : <><FiShield size={12} /> Block</>}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
