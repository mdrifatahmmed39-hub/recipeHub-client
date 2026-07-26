'use client';
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "../../components/auth/AuthProvider";
import { showToast } from "../../lib/sweetalert";
import { FiUser, FiMail, FiImage, FiLock } from "react-icons/fi";
import { staggerContainer, staggerItem, fadeUp } from "../../lib/motion";

export default function RegisterPage() {
  const router = useRouter();
  const { register, googleLogin } = useAuth();
  const [name, setName]       = useState("");
  const [email, setEmail]     = useState("");
  const [image, setImage]     = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const validatePassword = (pwd) => {
    if (pwd.length < 6) return "Password must be at least 6 characters.";
    if (!/[A-Z]/.test(pwd)) return "Password must contain at least one uppercase letter.";
    if (!/[a-z]/.test(pwd)) return "Password must contain at least one lowercase letter.";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const pwdError = validatePassword(password);
    if (pwdError) { showToast(pwdError, "error"); return; }
    setLoading(true);
    try {
      await register({ name, email, image, password });
      showToast("Registered successfully! Please login.", "success");
      router.push("/login");
    } catch (err) {
      showToast(err.message || "Registration failed", "error");
    } finally { setLoading(false); }
  };

  const handleGoogleRegister = async () => {
    try {
      await googleLogin();
      showToast("Registered with Google!", "success");
      router.push("/");
    } catch (err) {
      showToast(err.message || "Google sign up failed", "error");
    }
  };

  const fields = [
    { icon: FiUser,  type: "text",     placeholder: "Full Name",                      value: name,     setter: setName,     required: true  },
    { icon: FiMail,  type: "email",    placeholder: "Email Address",                  value: email,    setter: setEmail,    required: true  },
    { icon: FiImage, type: "text",     placeholder: "Profile Image URL (optional)",   value: image,    setter: setImage,    required: false },
    { icon: FiLock,  type: "password", placeholder: "Password",                       value: password, setter: setPassword, required: true  },
  ];

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <motion.form
        onSubmit={handleSubmit}
        variants={staggerContainer(0.08, 0.1)}
        initial="hidden"
        animate="visible"
        className="bg-white rounded-[3rem] shadow-2xl p-10 w-full max-w-md border border-stone-100"
      >
        <motion.div variants={fadeUp}>
          <h2 className="text-3xl font-extrabold mb-2">Join RecipeHub</h2>
          <p className="text-stone-500 mb-8">Create your account and start sharing</p>
        </motion.div>

        {fields.map(({ icon: Icon, type, placeholder, value, setter, required }) => (
          <motion.div key={placeholder} variants={staggerItem} className="relative mb-4">
            <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type={type}
              placeholder={placeholder}
              value={value}
              onChange={(e) => setter(e.target.value)}
              required={required}
              className="w-full pl-12 pr-4 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-dark/20 text-sm"
            />
          </motion.div>
        ))}

        <motion.p variants={staggerItem} className="text-xs text-stone-400 -mt-2 mb-4 pl-1">
          Min 6 characters · one uppercase · one lowercase
        </motion.p>

        <motion.button
          variants={staggerItem}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          type="submit"
          disabled={loading}
          className="w-full py-4 rounded-full bg-brand-dark text-white font-extrabold hover:bg-brand-light transition shadow-xl disabled:opacity-60 mt-2"
        >
          {loading ? "Creating account…" : "Register"}
        </motion.button>

        <motion.button
          variants={staggerItem}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={handleGoogleRegister}
          className="w-full mt-3 py-4 rounded-full bg-white border-2 border-stone-200 text-stone-700 font-extrabold hover:bg-stone-50 transition shadow-md"
        >
          Register with Google
        </motion.button>

        <motion.p variants={staggerItem} className="text-center text-sm text-stone-500 mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-brand-dark font-bold hover:underline">Login</Link>
        </motion.p>
      </motion.form>
    </div>
  );
}
