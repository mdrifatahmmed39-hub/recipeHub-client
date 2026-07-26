'use client';
import { useEffect, useState, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import api from "../../lib/axios";
import { useAuth } from "../../components/auth/AuthProvider";
import { staggerContainer, staggerItem, scalePop } from "../../lib/motion";
import { FiCheckCircle, FiAward, FiArrowRight, FiHash } from "react-icons/fi";

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams();
  const { refreshUser } = useAuth();

  const [status,        setStatus]        = useState("processing");
  const [type,          setType]          = useState("premium");
  const [transactionId, setTransactionId] = useState(null);
  const [recipeName,    setRecipeName]    = useState(null);
  const saved = useRef(false);

  useEffect(() => {
    if (saved.current) return;
    saved.current = true;

    const paymentType = searchParams.get("type") || "premium";
    const sessionId   = searchParams.get("sessionId");

    setType(paymentType);

    const pending = (() => {
      try { return JSON.parse(sessionStorage.getItem("pendingRecipePurchase") || "null"); }
      catch { return null; }
    })();

    if (pending?.recipeName) setRecipeName(pending.recipeName);

    const idempotencyKey = sessionId || `${paymentType}_${Date.now()}`;

    const body = paymentType === "recipe"
      ? {
          type:           "recipe",
          recipeId:       pending?.recipeId   || null,
          recipeName:     pending?.recipeName || null,
          amount:         1.99,
          idempotencyKey,
        }
      : {
          type:           "premium",
          amount:         9.99,
          idempotencyKey,
        };

    api.post("/api/payments/save", body)
      .then(({ data }) => {
        sessionStorage.removeItem("pendingRecipePurchase");

        if (data.transactionId) setTransactionId(data.transactionId);

        if (data.duplicate) {
          setStatus("duplicate");
        } else {
          setStatus("success");
          if (paymentType === "premium") refreshUser();
        }
      })
      .catch((err) => {
        console.error("Payment save error:", err);
        setStatus("error");
      });
  }, []);

  const isPremium = type === "premium";

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <motion.div
        variants={staggerContainer(0.12, 0.1)}
        initial="hidden"
        animate="visible"
        className="bg-white rounded-[3rem] shadow-2xl border border-stone-100 p-10 md:p-14 max-w-lg w-full text-center"
      >
        {status === "processing" && (
          <motion.div variants={staggerItem} className="py-8">
            <div className="inline-block w-14 h-14 border-4 border-brand-dark border-t-transparent rounded-full animate-spin mb-6" />
            <p className="text-xl font-bold text-stone-500">Saving your payment…</p>
          </motion.div>
        )}

        {(status === "success" || status === "duplicate") && (
          <>
            <motion.div
              variants={scalePop}
              className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-6 ${isPremium ? "bg-amber-50" : "bg-emerald-50"}`}
            >
              {isPremium
                ? <FiAward size={44} className="text-amber-500" />
                : <FiCheckCircle size={44} className="text-emerald-500" />}
            </motion.div>

            <motion.h1 variants={staggerItem} className="text-3xl font-extrabold mb-3">
              {isPremium ? "🎉 You're Premium!" : "✅ Recipe Purchased!"}
            </motion.h1>

            <motion.p variants={staggerItem} className="text-stone-500 mb-6">
              {status === "duplicate"
                ? "This payment was already recorded."
                : isPremium
                  ? "Your premium membership is now active. Enjoy unlimited recipe uploads!"
                  : "The recipe has been added to your purchased collection."}
            </motion.p>

            <motion.div
              variants={staggerItem}
              className="mb-8 p-5 rounded-2xl bg-stone-50 border border-stone-100 text-left space-y-3"
            >
              <div className="flex items-start gap-3">
                <FiCheckCircle className="text-green-500 shrink-0 mt-0.5" size={16} />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-stone-400">Status</p>
                  <p className="text-sm font-extrabold text-green-600">Payment Completed</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <FiAward className="text-amber-500 shrink-0 mt-0.5" size={16} />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-stone-400">Type</p>
                  <p className="text-sm font-bold">
                    {isPremium ? "Premium Membership ($9.99)" : `Recipe Purchase ($1.99)${recipeName ? ` — ${recipeName}` : ""}`}
                  </p>
                </div>
              </div>

              {transactionId && (
                <div className="flex items-start gap-3">
                  <FiHash className="text-brand-dark shrink-0 mt-0.5" size={16} />
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-stone-400">Transaction ID</p>
                    <p className="text-sm font-mono text-stone-600 break-all">{transactionId}</p>
                  </div>
                </div>
              )}
            </motion.div>

            <motion.div variants={staggerItem} className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-brand-dark text-white font-extrabold hover:bg-brand-light transition shadow-lg"
              >
                Go to Dashboard <FiArrowRight />
              </Link>
              {!isPremium && (
                <Link
                  href="/dashboard/purchased"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-stone-100 text-stone-700 font-extrabold hover:bg-stone-200 transition"
                >
                  My Purchases
                </Link>
              )}
            </motion.div>
          </>
        )}

        {status === "error" && (
          <>
            <motion.div variants={staggerItem} className="text-7xl mb-6">⚠️</motion.div>
            <motion.h1 variants={staggerItem} className="text-2xl font-extrabold mb-3">Something went wrong</motion.h1>
            <motion.p variants={staggerItem} className="text-stone-500 mb-8">
              Payment may have succeeded but we couldn't save it. Please contact support.
            </motion.p>
            <motion.div variants={staggerItem}>
              <Link href="/dashboard" className="px-6 py-3 rounded-full bg-brand-dark text-white font-extrabold hover:bg-brand-light transition">
                Go to Dashboard
              </Link>
            </motion.div>
          </>
        )}
      </motion.div>
    </div>
  );
}
