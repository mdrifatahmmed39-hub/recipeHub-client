'use client';
import { useState, useEffect } from "react";
import Link from "next/link";
import api from "../../../lib/axios";
import { showToast, showConfirm } from "../../../lib/sweetalert";
import { FiEdit2, FiTrash2, FiEye, FiX } from "react-icons/fi";

const CATEGORIES  = ["Breakfast","Lunch","Dinner","Dessert","Snack","Vegan","Seafood"];
const DIFFICULTIES = ["Easy","Medium","Hard"];

export default function MyRecipesPage() {
  const [recipes,    setRecipes]    = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [editRecipe, setEditRecipe] = useState(null);
  const [saving,     setSaving]     = useState(false);

  useEffect(() => {
    api.get("/api/dashboard/my-recipes")
      .then((r) => setRecipes(r.data.recipes || []))
      .finally(() => setLoading(false));
  }, []);

  const deleteRecipe = async (id, name) => {
    const ok = await showConfirm(`Delete "${name}"?`, "This action cannot be undone.");
    if (!ok) return;
    try {
      await api.delete(`/api/recipes/${id}`);
      setRecipes((prev) => prev.filter((r) => r._id !== id));
      showToast("Recipe deleted", "success");
    } catch {
      showToast("Failed to delete", "error");
    }
  };

  const saveEdit = async () => {
    setSaving(true);
    try {
      await api.put(`/api/recipes/${editRecipe._id}`, {
        recipeName: editRecipe.recipeName, recipeImage: editRecipe.recipeImage,
        category: editRecipe.category, cuisineType: editRecipe.cuisineType,
        difficultyLevel: editRecipe.difficultyLevel, preparationTime: editRecipe.preparationTime,
        ingredients: editRecipe.ingredients, instructions: editRecipe.instructions,
      });
      setRecipes((prev) => prev.map((r) => r._id === editRecipe._id ? { ...r, ...editRecipe } : r));
      showToast("Recipe updated!", "success");
      setEditRecipe(null);
    } catch {
      showToast("Failed to update", "error");
    } finally { setSaving(false); }
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-extrabold">My Recipes</h1>
        <Link href="/dashboard/add-recipe" className="px-5 py-2.5 rounded-full bg-brand-dark text-white text-sm font-extrabold hover:bg-brand-light transition shadow">
          + Add New
        </Link>
      </div>

      {loading ? (
        <div className="py-20 text-center">
          <div className="inline-block w-8 h-8 border-4 border-brand-dark border-t-transparent rounded-full animate-spin" />
        </div>
      ) : recipes.length === 0 ? (
        <div className="bg-white rounded-[2.5rem] p-10 text-center text-stone-400 shadow-xl border border-stone-100">
          <p className="text-lg mb-4">No recipes yet.</p>
          <Link href="/dashboard/add-recipe" className="px-6 py-3 rounded-full bg-brand-dark text-white font-extrabold hover:bg-brand-light transition">
            Add Your First Recipe
          </Link>
        </div>
      ) : (
        <>
          <div className="hidden sm:block bg-white rounded-[2.5rem] overflow-hidden shadow-xl border border-stone-100">
            <table className="w-full text-sm">
              <thead className="bg-stone-50 text-stone-500 font-extrabold uppercase tracking-wider text-xs">
                <tr>
                  <th className="text-left px-6 py-4">Recipe</th>
                  <th className="text-left px-6 py-4">Category</th>
                  <th className="text-left px-6 py-4">Likes</th>
                  <th className="text-left px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {recipes.map((r) => (
                  <tr key={r._id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {r.recipeImage && <img src={r.recipeImage} alt={r.recipeName} className="w-10 h-10 rounded-xl object-cover shrink-0" />}
                        <span className="font-bold">{r.recipeName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-stone-500">{r.category}</td>
                    <td className="px-6 py-4">{r.likesCount || 0}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Link href={`/browse/${r._id}`} title="View" className="p-2 rounded-lg hover:bg-stone-100 text-stone-500 hover:text-brand-dark transition"><FiEye size={16} /></Link>
                        <button onClick={() => setEditRecipe({ ...r })} title="Edit" className="p-2 rounded-lg hover:bg-blue-50 text-stone-500 hover:text-blue-600 transition"><FiEdit2 size={16} /></button>
                        <button onClick={() => deleteRecipe(r._id, r.recipeName)} title="Delete" className="p-2 rounded-lg hover:bg-red-50 text-stone-500 hover:text-red-500 transition"><FiTrash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="sm:hidden space-y-4">
            {recipes.map((r) => (
              <div key={r._id} className="bg-white rounded-2xl shadow-md border border-stone-100 overflow-hidden">
                <div className="flex items-center gap-3 p-4 border-b border-stone-50">
                  {r.recipeImage && <img src={r.recipeImage} alt={r.recipeName} className="w-12 h-12 rounded-xl object-cover shrink-0" />}
                  <div className="min-w-0">
                    <p className="font-extrabold truncate">{r.recipeName}</p>
                    <p className="text-xs text-stone-400">{r.category} · {r.likesCount || 0} likes</p>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 px-4 py-3">
                  <Link href={`/browse/${r._id}`} className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-stone-100 text-stone-600 text-xs font-bold hover:bg-stone-200 transition"><FiEye size={13} /> View</Link>
                  <button onClick={() => setEditRecipe({ ...r })} className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-blue-50 text-blue-600 text-xs font-bold hover:bg-blue-100 transition"><FiEdit2 size={13} /> Edit</button>
                  <button onClick={() => deleteRecipe(r._id, r.recipeName)} className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 text-red-500 text-xs font-bold hover:bg-red-100 transition"><FiTrash2 size={13} /> Delete</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {editRecipe && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-start justify-center p-4 overflow-y-auto" onClick={() => setEditRecipe(null)}>
          <div className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl my-8 p-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-extrabold">Edit Recipe</h2>
              <button onClick={() => setEditRecipe(null)} className="p-2 rounded-full hover:bg-stone-100"><FiX size={20} /></button>
            </div>
            <div className="space-y-4">
              {[["recipeName","Recipe Name"],["recipeImage","Image URL"],["cuisineType","Cuisine Type"],["preparationTime","Prep Time (min)"]].map(([f,l]) => (
                <div key={f}>
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-1 block">{l}</label>
                  <input value={editRecipe[f] || ""} onChange={(e) => setEditRecipe((p) => ({...p,[f]:e.target.value}))} className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-dark/20 text-sm" />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-1 block">Category</label>
                  <select value={editRecipe.category || ""} onChange={(e) => setEditRecipe((p) => ({...p,category:e.target.value}))} className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none text-sm">
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-1 block">Difficulty</label>
                  <select value={editRecipe.difficultyLevel || ""} onChange={(e) => setEditRecipe((p) => ({...p,difficultyLevel:e.target.value}))} className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none text-sm">
                    {DIFFICULTIES.map((d) => <option key={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              {[["ingredients","Ingredients (comma separated)"],["instructions","Instructions"]].map(([f,l]) => (
                <div key={f}>
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-1 block">{l}</label>
                  <textarea value={editRecipe[f] || ""} onChange={(e) => setEditRecipe((p) => ({...p,[f]:e.target.value}))} rows={3} className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none text-sm resize-none" />
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setEditRecipe(null)} className="flex-1 py-3 rounded-full font-extrabold bg-stone-100 hover:bg-stone-200 text-stone-600">Cancel</button>
              <button onClick={saveEdit} disabled={saving} className="flex-1 py-3 rounded-full font-extrabold bg-brand-dark text-white hover:bg-brand-light shadow-lg disabled:opacity-60">
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
