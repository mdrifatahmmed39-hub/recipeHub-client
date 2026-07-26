'use client';
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "../../../lib/axios";
import { useAuth } from "../../../components/auth/AuthProvider";
import { showToast, showBlocked } from "../../../lib/sweetalert";
import { FiAlertTriangle } from "react-icons/fi";

export default function AddRecipePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [form, setForm] = useState({
    recipeName: "", recipeImage: "", category: "Breakfast",
    cuisineType: "", difficultyLevel: "Easy",
    preparationTime: "", ingredients: "", instructions: "",
  });
  const [recipeCount, setRecipeCount] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/api/dashboard/my-recipes")
      .then((r) => setRecipeCount((r.data.recipes || []).length))
      .catch(() => setRecipeCount(0));
  }, []);

  const atLimit = !user?.isPremium && recipeCount !== null && recipeCount >= 2;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (user?.isBlocked) { showBlocked(); return; }
    try {
      await api.post("/api/recipes", form);
      showToast("Recipe created!", "success");
      router.push("/dashboard/my-recipes");
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to create recipe";
      showToast(msg, "error");
      setError(msg);
    }
  };

  return (
    <div className="w-full">
      <h1 className="text-4xl font-extrabold mb-8">Add Recipe</h1>

      {atLimit && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-50 text-amber-700 font-bold border border-amber-200 flex items-start gap-3">
          <FiAlertTriangle className="shrink-0 mt-0.5" size={18} />
          <span>
            You have used {recipeCount}/2 free recipe slots.{" "}
            <button
              onClick={() => router.push("/dashboard")}
              className="underline hover:text-amber-900 transition"
            >
              Upgrade to Premium
            </button>{" "}
            for unlimited uploads.
          </span>
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-600 text-sm font-medium">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] shadow-xl border border-stone-100 p-8 space-y-5">
        <input
          placeholder="Recipe Name"
          value={form.recipeName}
          onChange={(e) => setForm({ ...form, recipeName: e.target.value })}
          required
          className="w-full px-5 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-dark/20 text-sm"
        />
        <input
          type="file"
          accept="image/*"
          onChange={async (e) => {
            const file = e.target.files[0];
            if (file) {
              const { uploadToImgbb } = await import("../../../lib/imgbb");
              const url = await uploadToImgbb(file);
              setForm({ ...form, recipeImage: url });
              showToast("Image uploaded!", "success");
            }
          }}
          required
          className="w-full px-5 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-dark/20 text-sm"
        />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-5 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-dark/20 text-sm">
          <option>Breakfast</option><option>Lunch</option><option>Dinner</option>
          <option>Dessert</option><option>Snack</option><option>Vegan</option><option>Seafood</option>
        </select>
        <input placeholder="Cuisine Type" value={form.cuisineType} onChange={(e) => setForm({ ...form, cuisineType: e.target.value })} className="w-full px-5 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-dark/20 text-sm" />
        <select value={form.difficultyLevel} onChange={(e) => setForm({ ...form, difficultyLevel: e.target.value })} className="w-full px-5 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-dark/20 text-sm">
          <option>Easy</option><option>Medium</option><option>Hard</option>
        </select>
        <input placeholder="Preparation Time (min)" value={form.preparationTime} onChange={(e) => setForm({ ...form, preparationTime: e.target.value })} className="w-full px-5 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-dark/20 text-sm" />
        <textarea placeholder="Ingredients (comma separated)" value={form.ingredients} onChange={(e) => setForm({ ...form, ingredients: e.target.value })} className="w-full px-5 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-dark/20 text-sm h-28" />
        <textarea placeholder="Instructions (step by step)" value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} className="w-full px-5 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-dark/20 text-sm h-36" />
        <button
          type="submit"
          disabled={atLimit}
          className="w-full py-4 rounded-full bg-brand-dark text-white font-extrabold hover:bg-brand-light transition shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {atLimit ? "Upgrade Required" : "Create Recipe"}
        </button>
      </form>
    </div>
  );
}
