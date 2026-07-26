'use client';
import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { FiSearch, FiClock, FiHeart } from "react-icons/fi";
import { fadeUp, staggerContainer, staggerItem } from "../../lib/motion";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const categories = ["All","Breakfast","Lunch","Dinner","Dessert","Snack","Vegan","Seafood"];

export default function BrowsePage() {
  const [recipes, setRecipes]       = useState([]);
  const [page, setPage]             = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [category, setCategory]     = useState("All");
  const [search, setSearch]         = useState("");

  useEffect(() => {
    fetch(`${API_URL}/api/recipes?page=${page}&limit=8&category=${category}`)
      .then((r) => r.json())
      .then((d) => { setRecipes(d.recipes || []); setTotalPages(d.totalPages || 1); })
      .catch(() => {});
  }, [page, category]);

  const filtered = recipes.filter((r) =>
    r.recipeName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div
      className="max-w-6xl mx-auto px-4 py-12"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      {/* Header */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible">
        <h1 className="text-4xl font-extrabold mb-2">Browse Recipes</h1>
        <p className="text-stone-500 mb-8">Discover your next favorite dish</p>
      </motion.div>

      {/* Category filters */}
      <motion.div
        className="flex flex-wrap gap-3 mb-8"
        variants={staggerContainer(0.05)}
        initial="hidden"
        animate="visible"
      >
        {categories.map((c) => (
          <motion.button
            key={c}
            variants={staggerItem}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => { setCategory(c); setPage(1); }}
            className={`px-4 py-2 rounded-full text-sm font-bold transition ${
              category === c
                ? "bg-brand-dark text-white shadow-lg"
                : "bg-stone-100 text-stone-600 hover:bg-stone-200"
            }`}
          >
            {c}
          </motion.button>
        ))}
      </motion.div>

      {/* Search */}
      <motion.div
        className="relative mb-8"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.4 }}
      >
        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
        <input
          type="text"
          placeholder="Search recipes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-3 rounded-2xl bg-white shadow-md border border-stone-100 focus:outline-none focus:ring-2 focus:ring-brand-dark/20"
        />
      </motion.div>

      {/* Recipe cards */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${category}-${page}`}
          variants={staggerContainer(0.07)}
          initial="hidden"
          animate="visible"
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
          className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {filtered.map((r) => (
            <motion.div
              key={r._id}
              variants={staggerItem}
              whileHover={{ y: -6, scale: 1.02 }}
              transition={{ type: "spring", stiffness: 280, damping: 20 }}
            >
              <Link
                href={`/browse/${r._id}`}
                className="group bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-shadow border border-stone-100 block h-full"
              >
                <div className="h-48 overflow-hidden">
                  <img
                    src={r.recipeImage || "https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=600&q=80"}
                    alt={r.recipeName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-dark">{r.category || "Recipe"}</span>
                  <h3 className="text-lg font-extrabold mt-1">{r.recipeName}</h3>
                  <div className="flex items-center gap-4 mt-3 text-xs text-stone-400">
                    <span className="flex items-center gap-1"><FiClock /> {r.preparationTime || 0}m</span>
                    <span className="flex items-center gap-1"><FiHeart className="text-red-400" /> {r.likesCount || 0}</span>
                  </div>
                  <span className="inline-block mt-4 text-xs font-bold text-brand-dark">View Details →</span>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Pagination */}
      <motion.div
        className="flex justify-center gap-2 mt-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
          <motion.button
            key={n}
            onClick={() => setPage(n)}
            whileHover={{ scale: 1.12 }}
            whileTap={{ scale: 0.9 }}
            className={`w-10 h-10 rounded-full font-extrabold shadow-sm transition ${
              page === n ? "bg-brand-dark text-white" : "bg-white text-stone-600 hover:bg-stone-100"
            }`}
          >
            {n}
          </motion.button>
        ))}
      </motion.div>
    </motion.div>
  );
}
