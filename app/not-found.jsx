'use client';
import Link from "next/link";
import { motion } from "framer-motion";
import { staggerContainer, staggerItem, fadeUp } from "../lib/motion";

export default function NotFound() {
  return (
    <motion.div
      className="max-w-xl mx-auto px-4 py-24 text-center"
      variants={staggerContainer(0.12, 0.1)}
      initial="hidden"
      animate="visible"
    >
      <motion.div
        variants={staggerItem}
        animate={{ y: [0, -12, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="text-[10rem] leading-none select-none mb-4">🍽️</div>
      </motion.div>

      <motion.h1 variants={staggerItem} className="text-6xl font-extrabold text-brand-dark mb-3">
        404
      </motion.h1>

      <motion.p variants={staggerItem} className="text-xl font-bold mb-2">
        Page Not Found
      </motion.p>

      <motion.p variants={staggerItem} className="text-stone-500 mb-10">
        Oops! The page you're looking for doesn't exist or has been moved.
      </motion.p>

      <motion.div
        variants={staggerItem}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        className="inline-block"
      >
        <Link
          href="/"
          className="px-8 py-4 rounded-full bg-brand-dark text-white font-extrabold shadow-xl"
        >
          ← Back to Home
        </Link>
      </motion.div>
    </motion.div>
  );
}
