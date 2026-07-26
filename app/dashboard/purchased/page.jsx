'use client';
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import api from "../../../lib/axios";
import { showToast } from "../../../lib/sweetalert";
import { FiClock, FiShoppingBag } from "react-icons/fi";
import { LuChefHat } from "react-icons/lu";

export default function PurchasedPage() {
  const [recipes, setRecipes]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const searchParams = useSearchParams();
  const router       = useRouter();
  const saved        = useRef(false);

  const loadRecipes = () =>
    api.get("/api/purchases")
      .then((r) => setRecipes(r.data.recipes || []))
      .catch(() => {})
      .finally(() => setLoading(false));

  useEffect(() => {
    if (searchParams.get("recipe") === "success" && !saved.current) {
      saved.current = true;
      const pending = (() => {
        try { return JSON.parse(sessionStorage.getItem("pendingRecipePurchase") || "null"); }
        catch { return null; }
      })();

      api.post("/api/payments/save", {
        type:       "recipe",
        recipeId:   pending?.recipeId   || null,
        recipeName: pending?.recipeName || null,
        amount:     1.99,
      })
        .then(() => {
          sessionStorage.removeItem("pendingRecipePurchase");
          showToast("Recipe purchased successfully!", "success");
          loadRecipes();
        })
        .catch(() => {
          showToast("Purchase saved!", "info");
          loadRecipes();
        })
        .finally(() => router.replace("/dashboard/purchased"));
    } else {
      loadRecipes();
    }
  }, []);

  return (
    <div className="w-full">
      <h1 className="text-4xl font-extrabold mb-8">My Purchased Recipes</h1>

      {loading ? (
        <div className="py-20 text-center">
          <div className="inline-block w-8 h-8 border-4 border-brand-dark border-t-transparent rounded-full animate-spin" />
        </div>
      ) : recipes.length === 0 ? (
        <div className="bg-white rounded-[2.5rem] shadow-xl border border-stone-100 p-10 text-center text-stone-500">
          <FiShoppingBag className="mx-auto mb-4 text-stone-300" size={40} />
          <p className="text-lg mb-4">No purchased recipes yet.</p>
          <Link href="/browse" className="px-6 py-3 rounded-full bg-brand-dark text-white font-extrabold hover:bg-brand-light transition">
            Browse Recipes
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recipes.map((r) => (
            <div key={r._id} className="bg-white rounded-3xl shadow-md border border-stone-100 overflow-hidden hover:-translate-y-1 transition-all">
              <div className="h-48 overflow-hidden">
                <img
                  src={r.recipeImage || "https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=600&q=80"}
                  alt={r.recipeName}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-5">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-dark">{r.category}</span>
                <h3 className="text-xl font-extrabold mt-1 mb-2">{r.recipeName}</h3>
                <div className="flex items-center gap-4 text-xs text-stone-400 mb-4">
                  <span className="flex items-center gap-1"><FiClock /> {r.preparationTime} min</span>
                  <span className="flex items-center gap-1"><LuChefHat /> {r.difficultyLevel}</span>
                </div>
                <Link href={`/browse/${r._id}`} className="block w-full text-center py-2 rounded-full bg-brand-dark text-white font-extrabold text-sm hover:bg-brand-light transition">
                  View Recipe
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
