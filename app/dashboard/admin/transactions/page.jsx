'use client';
import { useState, useEffect } from "react";
import api from "../../../../lib/axios";
import { showToast } from "../../../../lib/sweetalert";
import { FiCheckCircle } from "react-icons/fi";

export default function AdminTransactionsPage() {
  const [txns, setTxns]     = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/admin/transactions")
      .then((r) => setTxns(r.data.transactions || []))
      .catch(() => showToast("Failed to load transactions", "error"))
      .finally(() => setLoading(false));
  }, []);

  const total = txns.reduce((s, t) => s + (t.amount || 0), 0);

  const TypeBadge = ({ type }) => (
    <span className={`px-2 py-1 rounded-full text-xs font-extrabold ${type === "recipe" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}>
      {type === "recipe" ? "Recipe" : "Premium"}
    </span>
  );

  return (
    <div className="w-full">
      <h1 className="text-4xl font-extrabold mb-2">Transactions</h1>
      <p className="text-stone-500 mb-8">
        {txns.length} transactions · Revenue: <span className="font-extrabold text-stone-800">${total.toFixed(2)}</span>
      </p>

      {loading ? (
        <div className="py-20 text-center"><div className="inline-block w-8 h-8 border-4 border-brand-dark border-t-transparent rounded-full animate-spin" /></div>
      ) : txns.length === 0 ? (
        <div className="bg-white rounded-[2.5rem] p-10 text-center text-stone-400 shadow-xl border border-stone-100">
          No transactions yet
        </div>
      ) : (
        <>
          <div className="hidden sm:block bg-white rounded-[2.5rem] overflow-hidden shadow-xl border border-stone-100">
            <table className="w-full text-sm">
              <thead className="bg-stone-50 text-stone-500 font-extrabold uppercase tracking-wider text-xs">
                <tr>
                  <th className="text-left px-6 py-4">User</th>
                  <th className="text-left px-6 py-4">Type</th>
                  <th className="text-left px-6 py-4">Amount</th>
                  <th className="text-left px-6 py-4 hidden lg:table-cell">Transaction ID</th>
                  <th className="text-left px-6 py-4">Status</th>
                  <th className="text-left px-6 py-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {txns.map((t) => (
                  <tr key={t._id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-6 py-4 font-bold text-stone-700 max-w-[200px] truncate">{t.userEmail}</td>
                    <td className="px-6 py-4"><TypeBadge type={t.type} /></td>
                    <td className="px-6 py-4 font-extrabold">${(t.amount || 0).toFixed(2)}</td>
                    <td className="px-6 py-4 font-mono text-xs text-stone-400 hidden lg:table-cell">{t.transactionId?.slice(0, 22)}…</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-50 text-green-600 text-xs font-extrabold">
                        <FiCheckCircle size={11} /> {t.paymentStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-stone-400 text-xs">
                      {new Date(t.paidAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="sm:hidden space-y-4">
            {txns.map((t) => (
              <div key={t._id} className="bg-white rounded-2xl shadow-md border border-stone-100 p-4">
                <div className="flex items-center justify-between mb-2">
                  <TypeBadge type={t.type} />
                  <span className="font-extrabold text-stone-800 text-lg">${(t.amount || 0).toFixed(2)}</span>
                </div>
                <p className="text-sm text-stone-600 break-all mb-1">{t.userEmail}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-stone-400">
                    {new Date(t.paidAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-50 text-green-600 text-xs font-extrabold">
                    <FiCheckCircle size={11} /> {t.paymentStatus}
                  </span>
                </div>
                <p className="font-mono text-xs text-stone-300 mt-2 truncate">ID: {t.transactionId}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
