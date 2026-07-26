'use client';
import { motion } from "framer-motion";
import Link from "next/link";
import { FiArrowRight, FiStar, FiClock, FiHeart } from "react-icons/fi";
import { useState, useEffect } from "react";
import { useAuth } from "../components/auth/AuthProvider";
import {
  fadeUp, fadeIn, slideLeft, slideRight,
  staggerContainer, staggerItem, scalePop,
} from "../lib/motion";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

async function publicGet(path) {
  try {
    const res = await fetch(`${API_URL}${path}`);
    if (!res.ok) return {};
    return res.json();
  } catch { return {}; }
}

export default function HomePage() {
  const { user } = useAuth();
  const [featured, setFeatured] = useState([]);
  const [popular,  setPopular]  = useState([]);

  useEffect(() => {
    publicGet("/api/recipes/featured").then((d) => setFeatured(d.recipes || []));
    publicGet("/api/recipes/popular").then((d)  => setPopular(d.recipes  || []));
  }, []);

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-dark to-brand-light text-white">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M0 50 Q25 30 50 50 T100 50 L100 100 L0 100 Z" fill="white" />
          </svg>
        </div>
        <div className="max-w-6xl mx-auto px-4 py-24 md:py-32 relative z-10">
          <motion.div
            variants={staggerContainer(0.15, 0.1)}
            initial="hidden"
            animate="visible"
            className="max-w-2xl"
          >
            <motion.p variants={fadeUp} className="text-white/70 font-bold uppercase tracking-widest text-sm mb-4">
              🍽️ Welcome to RecipeHub
            </motion.p>
            <motion.h1 variants={fadeUp} className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1] mb-6">
              Share the Taste of{" "}
              <span className="underline decoration-4 decoration-white/40">Inspiration</span>
            </motion.h1>
            <motion.p variants={fadeUp} className="text-lg md:text-xl text-white/90 mb-8">
              Discover, create, and share amazing recipes from chefs and food lovers around the world.
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-wrap gap-4">
              <Link
                href="/browse"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-brand-dark font-extrabold shadow-xl hover:scale-105 transition-transform"
              >
                Browse Recipes <FiArrowRight />
              </Link>
              {!user && (
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white/10 border border-white/30 text-white font-extrabold hover:bg-white/20 transition"
                >
                  Join Free
                </Link>
              )}
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 my-16">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          <h2 className="text-3xl font-extrabold mb-2">Featured Recipes</h2>
          <p className="text-stone-500 mb-8">Handpicked by our chefs</p>
        </motion.div>

        <motion.div
          variants={staggerContainer(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="grid md:grid-cols-3 gap-6"
        >
          {featured.length === 0 && (
            <motion.p variants={fadeIn} className="text-stone-400 col-span-3 text-center py-10">
              No featured recipes yet.
            </motion.p>
          )}
          {featured.map((r) => (
            <motion.div key={r._id} variants={staggerItem}>
              <Link
                href={`/browse/${r._id}`}
                className="group bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all hover:-translate-y-1 border border-stone-100 block h-full"
              >
                <div className="h-48 overflow-hidden">
                  <img
                    src={r.recipeImage || "https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=600&q=80"}
                    alt={r.recipeName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6">
                  <span className="inline-block px-2 py-0.5 rounded-full bg-brand-dark/10 text-brand-dark text-xs font-extrabold uppercase tracking-wider mb-2">
                    {r.category}
                  </span>
                  <h3 className="text-xl font-extrabold mb-1">{r.recipeName}</h3>
                  <p className="text-sm text-stone-500 mb-1">{r.cuisineType || "—"}</p>
                  <div className="flex items-center gap-1 text-xs text-stone-400">
                    <FiClock size={12} /> {r.preparationTime || "—"} min
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-16">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
        >
          <h2 className="text-3xl font-extrabold mb-2">Popular Recipes</h2>
          <p className="text-stone-500 mb-8">Most liked by our community</p>
        </motion.div>

        {popular.length === 0 ? (
          <motion.p
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            className="text-stone-400 text-center py-10"
          >
            No popular recipes yet. Be the first to like!
          </motion.p>
        ) : (
          <motion.div
            variants={staggerContainer(0.08)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {popular.slice(0, 6).map((r) => (
              <motion.div
                key={r._id}
                variants={staggerItem}
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Link
                  href={`/browse/${r._id}`}
                  className="flex gap-4 bg-white rounded-3xl p-5 shadow-md hover:shadow-xl transition-all border border-stone-100 h-full"
                >
                  <img
                    src={r.recipeImage || "https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=300&q=80"}
                    alt={r.recipeName}
                    className="w-24 h-24 rounded-2xl object-cover shrink-0"
                  />
                  <div className="flex flex-col justify-center min-w-0">
                    <h3 className="font-extrabold text-lg leading-tight truncate">{r.recipeName}</h3>
                    <p className="text-xs text-stone-500 mt-1 truncate">
                      by <span className="font-bold text-stone-700">{r.authorName || "Unknown"}</span>
                    </p>
                    <div className="flex items-center gap-1 mt-2 text-sm font-extrabold text-red-500">
                      <FiHeart className="shrink-0" /> {r.likesCount || 0} likes
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>

      <section className="bg-stone-900 text-white overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 py-20 grid md:grid-cols-2 gap-10 items-center">
          <motion.div
            variants={slideLeft}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            <h2 className="text-4xl font-extrabold mb-6">Why Join RecipeHub?</h2>
            <motion.ul
              variants={staggerContainer(0.12)}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="space-y-5 text-stone-300"
            >
              {[
                "Discover thousands of recipes from around the world.",
                "Save your favorites and create your personal cookbook.",
                "Upgrade to premium for unlimited uploads.",
              ].map((text) => (
                <motion.li key={text} variants={staggerItem} className="flex items-start gap-3">
                  <FiStar className="text-brand-light shrink-0 mt-0.5" /> {text}
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>
          <motion.div
            variants={slideRight}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="rounded-3xl overflow-hidden shadow-2xl"
          >
            <img
              src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80"
              alt="Food inspiration"
              className="w-full h-72 object-cover"
            />
          </motion.div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-20">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl font-extrabold mb-3">How It Works</h2>
          <p className="text-stone-500 max-w-xl mx-auto">
            Start cooking and sharing in three simple steps.
          </p>
        </motion.div>
        <motion.div
          variants={staggerContainer(0.12)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="grid md:grid-cols-3 gap-8 text-center"
        >
          {[
            { num: "01", title: "Create an Account",   desc: "Sign up for free and set up your chef profile in seconds." },
            { num: "02", title: "Share Your Recipes",  desc: "Upload your favorite recipes with photos and step-by-step instructions." },
            { num: "03", title: "Discover & Connect",  desc: "Browse thousands of recipes and connect with food lovers worldwide." },
          ].map(({ num, title, desc }) => (
            <motion.div
              key={num}
              variants={staggerItem}
              className="bg-white rounded-3xl p-8 shadow-lg border border-stone-100 hover:-translate-y-1 transition-transform"
            >
              <div className="text-5xl font-extrabold text-brand-dark/20 mb-3">{num}</div>
              <h3 className="text-xl font-extrabold mb-2">{title}</h3>
              <p className="text-stone-500 text-sm">{desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <section className="max-w-6xl mx-auto px-4 pb-20">
        <motion.div
          variants={scalePop}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          className="bg-gradient-to-tr from-brand-light/10 to-brand-dark/10 rounded-[3rem] p-10 md:p-16 text-center"
        >
          <motion.h2
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-4xl font-extrabold mb-4"
          >
            Become a Premium Member
          </motion.h2>
          <motion.p
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-stone-600 max-w-xl mx-auto mb-8"
          >
            Unlock unlimited recipe uploads, premium badges, and exclusive chef-curated content.
          </motion.p>
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            className="inline-block"
          >
            <Link
              href={user ? "/dashboard" : "/register"}
              className="inline-block px-8 py-4 rounded-full bg-brand-dark text-white font-extrabold shadow-lg hover:bg-brand-light transition"
            >
              {user ? "Go to Dashboard" : "Get Started Today"}
            </Link>
          </motion.div>
        </motion.div>
      </section>
    </div>
  );
}
