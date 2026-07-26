'use client';
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "../../components/auth/AuthProvider";
import { showToast } from "../../lib/sweetalert";
import { FiMail, FiLock } from "react-icons/fi";
import { staggerContainer, staggerItem, fadeUp } from "../../lib/motion";

export default function LoginPage() {
  const router = useRouter();
  const { login, googleLogin } = useAuth();
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      showToast("Login successful!", "success");
      router.push("/");
    } catch (err) {
      showToast(err.message || "Login failed", "error");
    } finally { setLoading(false); }
  };

  const handleGoogleLogin = async () => {
    try {
      await googleLogin();
      showToast("Google login successful!", "success");
      router.push("/");
    } catch (err) {
      showToast(err.message || "Google login failed", "error");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.form
        onSubmit={handleSubmit}
        variants={staggerContainer(0.1, 0.1)}
        initial="hidden"
        animate="visible"
        className="bg-white rounded-[3rem] shadow-2xl p-10 w-full max-w-md border border-stone-100"
      >
        <motion.div variants={fadeUp}>
          <h2 className="text-3xl font-extrabold mb-2">Welcome Back</h2>
          <p className="text-stone-500 mb-8">Log in to access your recipes</p>
        </motion.div>

        <motion.div variants={staggerItem} className="relative mb-4">
          <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="email" placeholder="Email" value={email}
            onChange={(e) => setEmail(e.target.value)} required
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-dark/20 text-sm"
          />
        </motion.div>

        <motion.div variants={staggerItem} className="relative mb-6">
          <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="password" placeholder="Password" value={password}
            onChange={(e) => setPassword(e.target.value)} required
            className="w-full pl-12 pr-4 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-dark/20 text-sm"
          />
        </motion.div>

        <motion.button
          variants={staggerItem}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          type="submit"
          disabled={loading}
          className="w-full py-4 rounded-full bg-brand-dark text-white font-extrabold hover:bg-brand-light transition shadow-xl disabled:opacity-60"
        >
          {loading ? "Logging in…" : "Login"}
        </motion.button>

        <motion.button
          variants={staggerItem}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={handleGoogleLogin}
          className="w-full mt-3 py-4 rounded-full bg-white border-2 border-stone-200 text-stone-700 font-extrabold hover:bg-stone-50 transition shadow-md"
        >
          Login with Google
        </motion.button>

        <motion.p variants={staggerItem} className="text-center text-sm text-stone-500 mt-6">
          Don't have an account?{" "}
          <Link href="/register" className="text-brand-dark font-bold hover:underline">Register</Link>
        </motion.p>
      </motion.form>
    </div>
  );
}
