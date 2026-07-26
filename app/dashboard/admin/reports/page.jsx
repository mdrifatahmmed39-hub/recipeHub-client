'use client';
import { useState, useEffect } from "react";
import api from "../../../../lib/axios";
import { showToast, showConfirm } from "../../../../lib/sweetalert";
import { FiCheckCircle, FiTrash2, FiAlertTriangle } from "react-icons/fi";

export default function AdminReportsPage() {
  const [reports, setReports]   = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    api.get("/api/admin/reports")
      .then((r) => setReports(r.data.reports || []))
      .catch(() => showToast("Failed to load reports", "error"))
      .finally(() => setLoading(false));
  }, []);

  const dismiss = async (id) => {
    try {
      await api.put(`/api/admin/reports/${id}/dismiss`, {});
      setReports((prev) => prev.map((r) => r._id === id ? { ...r, status: "dismissed" } : r));
      showToast("Report dismissed", "info");
    } catch { showToast("Failed", "error"); }
  };

  const remove = async (id) => {
    const ok = await showConfirm("Remove this recipe?", "The recipe will be permanently deleted.");
    if (!ok) return;
    try {
      await api.put(`/api/admin/reports/${id}/remove`, {});
      setReports((prev) => prev.filter((r) => r._id !== id));
      showToast("Recipe removed", "success");
    } catch { showToast("Failed", "error"); }
  };

  const pending   = reports.filter((r) => r.status === "pending");
  const dismissed = reports.filter((r) => r.status === "dismissed");

  const reasonColors = {
    "Spam":              "bg-yellow-50 text-yellow-700",
    "Offensive Content": "bg-red-50 text-red-600",
    "Copyright Issue":   "bg-purple-50 text-purple-600",
  };
  const ReasonBadge = ({ reason }) => (
    <span className={`px-2 py-1 rounded-full text-xs font-extrabold whitespace-nowrap ${reasonColors[reason] || "bg-stone-100 text-stone-600"}`}>
      {reason}
    </span>
  );

  const Section = ({ data, showActions, title, titleClass = "" }) => (
    <div>
      <h2 className={`text-xl font-extrabold mb-4 ${titleClass}`}>{title}</h2>

      <div className="hidden sm:block bg-white rounded-[2.5rem] overflow-hidden shadow-xl border border-stone-100">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 text-stone-500 font-extrabold uppercase tracking-wider text-xs">
            <tr>
              <th className="text-left px-6 py-4">Recipe ID</th>
              <th className="text-left px-6 py-4">Reporter</th>
              <th className="text-left px-6 py-4">Reason</th>
              <th className="text-left px-6 py-4">Status</th>
              {showActions && <th className="text-left px-6 py-4">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {data.length === 0 && (
              <tr><td colSpan={showActions ? 5 : 4} className="px-6 py-10 text-center text-stone-400">No reports</td></tr>
            )}
            {data.map((r) => (
              <tr key={r._id} className="hover:bg-stone-50 transition-colors">
                <td className="px-6 py-4 font-mono text-xs text-stone-500">{r.recipeId?.slice(-8)}…</td>
                <td className="px-6 py-4 text-stone-600 max-w-[200px] truncate">{r.reporterEmail}</td>
                <td className="px-6 py-4"><ReasonBadge reason={r.reason} /></td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-extrabold ${r.status === "pending" ? "bg-orange-50 text-orange-600" : "bg-stone-100 text-stone-500"}`}>
                    {r.status}
                  </span>
                </td>
                {showActions && (
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => dismiss(r._id)} className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-green-50 text-green-600 hover:bg-green-100 text-xs font-extrabold transition">
                        <FiCheckCircle size={13} /> Dismiss
                      </button>
                      <button onClick={() => remove(r._id)} className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 text-red-600 hover:bg-red-100 text-xs font-extrabold transition">
                        <FiTrash2 size={13} /> Remove
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="sm:hidden space-y-3">
        {data.length === 0 && <p className="text-center text-stone-400 py-6">No reports</p>}
        {data.map((r) => (
          <div key={r._id} className="bg-white rounded-2xl shadow-md border border-stone-100 p-4">
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <p className="font-mono text-xs text-stone-400 mb-1">Recipe: {r.recipeId?.slice(-8)}…</p>
                <p className="text-sm text-stone-600 break-all">{r.reporterEmail}</p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-extrabold shrink-0 ${r.status === "pending" ? "bg-orange-50 text-orange-600" : "bg-stone-100 text-stone-500"}`}>
                {r.status}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <ReasonBadge reason={r.reason} />
              {showActions && (
                <div className="flex items-center gap-2">
                  <button onClick={() => dismiss(r._id)} className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-green-50 text-green-600 text-xs font-extrabold hover:bg-green-100 transition">
                    <FiCheckCircle size={12} /> Dismiss
                  </button>
                  <button onClick={() => remove(r._id)} className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 text-red-600 text-xs font-extrabold hover:bg-red-100 transition">
                    <FiTrash2 size={12} /> Remove
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="w-full">
      <div className="flex items-center gap-2 mb-2">
        <FiAlertTriangle className="text-orange-500" size={22} />
        <h1 className="text-4xl font-extrabold">Recipe Reports</h1>
      </div>
      <p className="text-stone-500 mb-8">{pending.length} pending · {dismissed.length} dismissed</p>

      {loading ? (
        <div className="py-20 text-center"><div className="inline-block w-8 h-8 border-4 border-brand-dark border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="space-y-10">
          <Section data={pending} showActions title="Pending Reports" />
          {dismissed.length > 0 && (
            <Section data={dismissed} showActions={false} title="Dismissed Reports" titleClass="text-stone-400" />
          )}
        </div>
      )}
    </div>
  );
}
