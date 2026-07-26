'use client';
import { useState, useEffect } from "react";
import Link from "next/link";
import api from "../../../lib/axios";
import { FiX, FiClock, FiHeart } from "react-icons/fi";
import { showToast } from "../../../lib/sweetalert";

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/favorites")
      .then((r) => setFavorites(r.data.favorites || []))
      .catch(() => showToast("Failed to load favorites", "error"))
      .finally(() => setLoading(false));
  }, []);

  const remove = async (recipeId) => {
    try {
      await api.delete(`/api/favorites/${recipeId}`);
      setFavorites((prev) => prev.filter((f) => f.recipeId !== recipeId));
      showToast("Removed from favorites", "info");
    } catch {
      showToast("Failed to remove", "error");
    }
  };

  if (loading) {
    return (
      <div className="w-full py-20 text-center">
        <div className="inline-block w-8 h-8 border-4 border-brand-dark border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full">
      <h1 className="text-4xl font-extrabold mb-8">My Favorites</h1>

      {favorites.length === 0 ? (
        <div className="bg-white rounded-[2.5rem] shadow-xl border border-stone-100 p-10 text-center text-stone-500">
          <FiHeart className="mx-auto mb-4 text-stone-300" size={40} />
          <p className="text-lg mb-4">No favorites yet.</p>
          <Link href="/browse" className="px-6 py-3 rounded-full bg-brand-dark text-white font-extrabold hover:bg-brand-light transition">
            Browse Recipes
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((f) => (
            <div
              key={f._id}
              className="bg-white rounded-3xl shadow-md border border-stone-100 overflow-hidden hover:-translate-y-1 transition-all relative"
            >
              <button
                onClick={() => remove(f.recipeId)}
                className="absolute top-3 right-3 bg-white/90 p-2 rounded-full shadow hover:text-red-500 z-10 transition"
                aria-label="Remove from favorites"
              >
                <FiX />
              </button>

              <Link href={`/browse/${f.recipeId}`} className="block h-48 overflow-hidden">
                <img
                  src={f.recipeImage || "https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=600&q=80"}
                  alt={f.recipeName}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </Link>

              <div className="p-5">
                {f.category && (
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-dark">
                    {f.category}
                  </span>
                )}
                <Link
                  href={`/browse/${f.recipeId}`}
                  className="block font-extrabold text-lg mt-1 hover:text-brand-dark transition truncate"
                >
                  {f.recipeName}
                </Link>
                {f.preparationTime && (
                  <div className="flex items-center gap-1 mt-2 text-xs text-stone-400">
                    <FiClock size={12} /> {f.preparationTime} min
                  </div>
                )}
                <Link
                  href={`/browse/${f.recipeId}`}
                  className="inline-block mt-4 px-4 py-1.5 rounded-full bg-brand-dark text-white text-xs font-extrabold hover:bg-brand-light transition"
                >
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
