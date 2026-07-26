'use client';
import { useState, useEffect } from "react";
import Link from "next/link";
import api from "../../../../lib/axios";
import { showToast, showConfirm } from "../../../../lib/sweetalert";
import { FiTrash2, FiStar, FiEdit2, FiX } from "react-icons/fi";

const CATEGORIES  = ["Breakfast","Lunch","Dinner","Dessert","Snack","Vegan","Seafood"];
const DIFFICULTIES = ["Easy","Medium","Hard"];

export default function AdminRecipesPage() {
  const [recipes, setRecipes]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [editRecipe, setEditRecipe] = useState(null);
  const [saving, setSaving]       = useState(false);

  useEffect(() => {
    api.get("/api/admin/recipes")
      .then((r) => setRecipes(r.data.recipes || []))
      .catch(() => showToast("Failed to load recipes", "error"))
      .finally(() => setLoading(false));
  }, []);

  const feature = async (id, name) => {
    const ok = await showConfirm(`Feature "${name}"?`, "It will appear on the home page.", "question");
    if (!ok) return;
    try {
      await api.put(`/api/admin/recipes/${id}/feature`, {});
      setRecipes((prev) => prev.map((r) => r._id === id ? { ...r, isFeatured: true } : r));
      showToast("Recipe featured!", "success");
    } catch { showToast("Failed", "error"); }
  };

  const unfeature = async (id, name) => {
    const ok = await showConfirm(`Remove "${name}" from featured?`, "", "question");
    if (!ok) return;
    try {
      await api.put(`/api/admin/recipes/${id}/unfeature`, {});
      setRecipes((prev) => prev.map((r) => r._id === id ? { ...r, isFeatured: false } : r));
      showToast("Removed from featured", "info");
    } catch { showToast("Failed", "error"); }
  };

  const delRecipe = async (id, name) => {
    const ok = await showConfirm(`Delete "${name}"?`, "This cannot be undone.");
    if (!ok) return;
    try {
      await api.delete(`/api/admin/recipes/${id}`);
      setRecipes((prev) => prev.filter((r) => r._id !== id));
      showToast("Deleted", "success");
    } catch { showToast("Failed", "error"); }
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
    } catch { showToast("Failed to update", "error"); }
    finally { setSaving(false); }
  };

  return (
    <div className="w-full">
      <h1 className="text-4xl font-extrabold mb-2">Manage Recipes</h1>
      <p className="text-stone-500 mb-8">{recipes.length} total recipes</p>

      {loading ? (
        <div className="py-20 text-center"><div className="inline-block w-8 h-8 border-4 border-brand-dark border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <>
          <div className="hidden sm:block bg-white rounded-[2.5rem] overflow-hidden shadow-xl border border-stone-100">
            <table className="w-full text-sm">
              <thead className="bg-stone-50 text-stone-500 font-extrabold uppercase tracking-wider text-xs">
                <tr>
                  <th className="text-left px-6 py-4">Recipe</th>
                  <th className="text-left px-6 py-4 hidden md:table-cell">Author</th>
                  <th className="text-left px-6 py-4 hidden md:table-cell">Category</th>
                  <th className="text-left px-6 py-4">Featured</th>
                  <th className="text-left px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {recipes.map((r) => (
                  <tr key={r._id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {r.recipeImage && <img src={r.recipeImage} alt={r.recipeName} className="w-10 h-10 rounded-xl object-cover shrink-0" />}
                        <Link href={`/browse/${r._id}`} className="font-bold hover:text-brand-dark transition">{r.recipeName}</Link>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-stone-500 hidden md:table-cell">{r.authorName}</td>
                    <td className="px-6 py-4 hidden md:table-cell">{r.category}</td>
                    <td className="px-6 py-4">
                      {r.isFeatured
                        ? <span className="px-2 py-1 rounded-full bg-amber-50 text-amber-600 text-xs font-extrabold">Featured</span>
                        : <span className="px-2 py-1 rounded-full bg-stone-100 text-stone-400 text-xs font-bold">Normal</span>}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => setEditRecipe({ ...r })} title="Edit" className="p-2 rounded-lg hover:bg-blue-50 text-stone-500 hover:text-blue-600 transition"><FiEdit2 size={15} /></button>
                        {r.isFeatured
                          ? <button onClick={() => unfeature(r._id, r.recipeName)} title="Unfeature" className="p-2 rounded-lg hover:bg-stone-100 text-amber-500 transition"><FiStar size={15} /></button>
                          : <button onClick={() => feature(r._id, r.recipeName)} title="Feature" className="p-2 rounded-lg hover:bg-amber-50 text-stone-400 hover:text-amber-500 transition"><FiStar size={15} /></button>}
                        <button onClick={() => delRecipe(r._id, r.recipeName)} title="Delete" className="p-2 rounded-lg hover:bg-red-50 text-stone-500 hover:text-red-500 transition"><FiTrash2 size={15} /></button>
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
                  <div className="min-w-0 flex-1">
                    <Link href={`/browse/${r._id}`} className="font-extrabold truncate block hover:text-brand-dark">{r.recipeName}</Link>
                    <p className="text-xs text-stone-400">{r.authorName} · {r.category}</p>
                  </div>
                  {r.isFeatured
                    ? <span className="px-2 py-1 rounded-full bg-amber-50 text-amber-600 text-xs font-extrabold shrink-0">Featured</span>
                    : <span className="px-2 py-1 rounded-full bg-stone-100 text-stone-400 text-xs font-bold shrink-0">Normal</span>}
                </div>
                <div className="flex items-center justify-end gap-2 px-4 py-3">
                  <button onClick={() => setEditRecipe({ ...r })} className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-blue-50 text-blue-600 text-xs font-bold hover:bg-blue-100 transition"><FiEdit2 size={12} /> Edit</button>
                  {r.isFeatured
                    ? <button onClick={() => unfeature(r._id, r.recipeName)} className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-stone-100 text-amber-600 text-xs font-bold hover:bg-stone-200 transition"><FiStar size={12} /> Unfeature</button>
                    : <button onClick={() => feature(r._id, r.recipeName)} className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-50 text-amber-600 text-xs font-bold hover:bg-amber-100 transition"><FiStar size={12} /> Feature</button>}
                  <button onClick={() => delRecipe(r._id, r.recipeName)} className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-red-50 text-red-500 text-xs font-bold hover:bg-red-100 transition"><FiTrash2 size={12} /> Delete</button>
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
