'use client';
import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import api from "../../../lib/axios";
import { useAuth } from "../../../components/auth/AuthProvider";
import { showToast, showBlocked } from "../../../lib/sweetalert";
import Link from "next/link";
import { LuChefHat } from "react-icons/lu";
import {
  FiArrowLeft, FiBookmark, FiClock,
  FiFlag, FiHeart, FiShoppingCart, FiStar, FiAward,
} from "react-icons/fi";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function RecipeDetailPage({ params }) {
  const { id } = use(params);
  const router  = useRouter();
  const { user } = useAuth();

  const [recipe, setRecipe]         = useState(null);
  const [loading, setLoading]       = useState(true);
  const [liked, setLiked]           = useState(false);
  const [favorited, setFavorited]   = useState(false);
  const [purchased, setPurchased]   = useState(false);
  const [isOwner, setIsOwner]       = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState("Spam");

  useEffect(() => {
    if (!id) return;
    setLoading(true);

    fetch(`${API_URL}/api/recipes/${id}`)
      .then((r) => r.json())
      .then((d) => {
        setRecipe(d.recipe);
        if (user?.email && d.recipe?.authorEmail === user.email) setIsOwner(true);
      })
      .catch(() => showToast("Failed to load recipe", "error"))
      .finally(() => setLoading(false));

    if (user) {
      api.get(`/api/recipes/${id}/liked`).then((r) => setLiked(r.data.liked)).catch(() => {});
      api.get("/api/favorites").then((r) => setFavorited((r.data.favorites || []).some((f) => f.recipeId === id))).catch(() => {});
      api.get(`/api/purchases/check/${id}`).then((r) => setPurchased(r.data.purchased)).catch(() => {});
    }
  }, [id, user?.email]);

  const handleLike = async () => {
    if (!user) return router.push("/login");
    if (user.isBlocked) return showBlocked();
    if (liked) { showToast("You already liked this recipe", "info"); return; }
    try {
      await api.post(`/api/recipes/${id}/like`, {});
      setLiked(true);
      setRecipe((prev) => ({ ...prev, likesCount: (prev.likesCount || 0) + 1 }));
      showToast("Liked!", "success");
    } catch (err) {
      if (err.response?.status === 409) {
        setLiked(true);
        showToast("You already liked this recipe", "info");
      } else {
        showToast("Failed to like", "error");
      }
    }
  };

  const handleFavorite = async () => {
    if (!user) return router.push("/login");
    if (user.isBlocked) return showBlocked();
    try {
      if (favorited) {
        await api.delete(`/api/favorites/${id}`);
        setFavorited(false);
        showToast("Removed from favorites", "info");
      } else {
        await api.post("/api/favorites", { recipeId: id });
        setFavorited(true);
        showToast("Added to favorites!", "success");
      }
    } catch {
      showToast("Action failed", "error");
    }
  };

  const handleRecipePurchase = async () => {
    if (!user) return router.push("/login");
    if (user.isBlocked) return showBlocked();
    if (isOwner) return showToast("You cannot purchase your own recipe", "info");
    if (purchased) return showToast("You already own this recipe", "info");
    try {
      sessionStorage.setItem("pendingRecipePurchase", JSON.stringify({
        recipeId:   id,
        recipeName: recipe?.recipeName || "Recipe",
      }));
      const res = await api.post("/api/stripe/create-checkout-session", {
        recipeId:   id,
        recipeName: recipe?.recipeName || "Recipe",
      });
      window.location.href = res.data.url;
    } catch (err) {
      console.error("Payment error:", err);
      showToast(err.message || "Payment failed to start", "error");
    }
  };

  const handlePremiumPurchase = async () => {
    if (!user) return router.push("/login");
    if (user.isBlocked) return showBlocked();
    try {
      const res = await api.post("/api/stripe/create-checkout-session", {});
      window.location.href = res.data.url;
    } catch (err) {
      console.error("Premium payment error:", err);
      showToast(err.message || "Payment failed to start", "error");
    }
  };

  const handleReport = async () => {
    if (!user) return router.push("/login");
    if (user.isBlocked) return showBlocked();
    if (isOwner) return showToast("You cannot report your own recipe", "info");
    try {
      await api.post(`/api/recipes/${id}/report`, { reason: reportReason });
      setShowReport(false);
      showToast("Report submitted", "success");
    } catch {
      showToast("Failed to submit report", "error");
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-20 text-center">
        <div className="inline-block w-10 h-10 border-4 border-brand-dark border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-20 text-center">
        <p className="text-2xl font-extrabold text-stone-500 mb-6">Recipe not found</p>
        <Link href="/browse" className="px-6 py-3 rounded-full bg-brand-dark text-white font-extrabold">
          Back to Browse
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <Link href="/browse" className="inline-flex items-center gap-2 text-sm font-bold text-stone-500 hover:text-brand-dark mb-8 transition">
        <FiArrowLeft /> Back to Browse
      </Link>

      <div className="grid md:grid-cols-2 gap-10">
        <div className="rounded-[3rem] overflow-hidden shadow-2xl">
          <img
            src={recipe.recipeImage || "https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800&q=80"}
            alt={recipe.recipeName}
            className="w-full h-80 md:h-[28rem] object-cover"
          />
        </div>

        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-brand-light/20 text-brand-dark text-xs font-extrabold uppercase tracking-wider mb-3">
            {recipe.category}
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-3">{recipe.recipeName}</h1>
          <p className="text-stone-500 mb-6">
            By <span className="font-bold text-stone-700">{recipe.authorName || "Unknown"}</span>
            {recipe.cuisineType ? ` · ${recipe.cuisineType}` : ""}
          </p>

          <div className="flex flex-wrap gap-5 text-sm text-stone-600 mb-8">
            {recipe.preparationTime && (
              <span className="flex items-center gap-2"><FiClock /> {recipe.preparationTime} min</span>
            )}
            {recipe.difficultyLevel && (
              <span className="flex items-center gap-2"><LuChefHat /> {recipe.difficultyLevel}</span>
            )}
            <span className="flex items-center gap-2">
              <FiStar className="text-amber-400" /> {recipe.likesCount || 0} likes
            </span>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleLike}
              disabled={liked}
              title={liked ? "Already liked" : "Like this recipe"}
              className={`flex items-center gap-2 px-5 py-3 rounded-full font-extrabold shadow-md transition
                ${liked ? "bg-red-100 text-red-500 cursor-not-allowed" : "bg-stone-900 text-white hover:bg-stone-700"}`}
            >
              <FiHeart /> {liked ? "Liked" : "Like"}
            </button>

            <button
              onClick={handleFavorite}
              className={`flex items-center gap-2 px-5 py-3 rounded-full font-extrabold shadow-md transition
                ${favorited ? "bg-brand-dark text-white" : "bg-stone-100 text-stone-600 hover:bg-stone-200"}`}
            >
              <FiBookmark /> {favorited ? "Saved" : "Favorite"}
            </button>

            {user && !isOwner && (
              <button
                onClick={handleRecipePurchase}
                disabled={purchased}
                title={purchased ? "Already purchased" : "Buy this recipe"}
                className={`flex items-center gap-2 px-5 py-3 rounded-full font-extrabold shadow-lg transition
                  ${purchased
                    ? "bg-emerald-100 text-emerald-600 cursor-not-allowed"
                    : "bg-emerald-600 text-white hover:bg-emerald-700"}`}
              >
                <FiShoppingCart /> {purchased ? "Purchased" : "Buy Recipe ($1.99)"}
              </button>
            )}

            {!isOwner && (
              <button
                onClick={() => { if (!user) return router.push("/login"); setShowReport(true); }}
                className="flex items-center gap-2 px-5 py-3 rounded-full bg-stone-100 text-stone-600 font-extrabold shadow-md hover:bg-stone-200 transition"
              >
                <FiFlag /> Report
              </button>
            )}
          </div>

          {user && !user.isPremium && (
            <div className="mt-5 p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-4">
              <p className="text-sm text-amber-700 font-bold">
                Unlock unlimited uploads and premium features.
              </p>
              <button
                onClick={handlePremiumPurchase}
                className="shrink-0 px-4 py-2 rounded-full bg-amber-500 text-white text-xs font-extrabold hover:bg-amber-600 transition"
              >
                Get Premium $9.99
              </button>
            </div>
          )}
          {user?.isPremium && (
            <div className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 text-amber-600 font-extrabold border border-amber-200 text-sm">
              <FiAward /> Premium Member
            </div>
          )}
        </div>
      </div>

      <div className="mt-16 grid md:grid-cols-2 gap-10">
        <div className="bg-white rounded-[2.5rem] p-8 shadow-lg border border-stone-100">
          <h3 className="text-2xl font-extrabold mb-5">Ingredients</h3>
          <ul className="space-y-2 text-stone-700 text-sm">
            {(recipe.ingredients || "No ingredients listed").split(",").map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-dark shrink-0 mt-1.5" />
                {item.trim()}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-white rounded-[2.5rem] p-8 shadow-lg border border-stone-100">
          <h3 className="text-2xl font-extrabold mb-5">Instructions</h3>
          <ol className="space-y-3 text-stone-700 text-sm">
            {(recipe.instructions || "No instructions provided.")
              .split(".")
              .filter((s) => s.trim())
              .map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="font-extrabold text-brand-dark shrink-0">{i + 1}.</span>
                  <span>{step.trim()}.</span>
                </li>
              ))}
          </ol>
        </div>
      </div>

      {showReport && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center px-4"
          onClick={() => setShowReport(false)}
        >
          <div
            className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-2xl font-extrabold mb-4">Report Recipe</h3>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full mb-5 px-4 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-dark/20"
            >
              <option>Spam</option>
              <option>Offensive Content</option>
              <option>Copyright Issue</option>
            </select>
            <div className="flex gap-3">
              <button
                onClick={() => setShowReport(false)}
                className="flex-1 py-3 rounded-full font-extrabold bg-stone-100 hover:bg-stone-200 text-stone-600"
              >
                Cancel
              </button>
              <button
                onClick={handleReport}
                className="flex-1 py-3 rounded-full font-extrabold bg-red-500 text-white hover:bg-red-600"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
