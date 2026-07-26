import Link from "next/link";
import { FiMail, FiPhone, FiMapPin, FiInstagram, FiTwitter, FiFacebook } from "react-icons/fi";

export default function Footer() {
  return (
    <footer className="bg-stone-900 text-stone-300 mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-12 grid md:grid-cols-4 gap-10">
        <div>
          <h3 className="text-xl font-extrabold text-white mb-3">RecipeHub</h3>
          <p className="text-sm leading-relaxed">Your destination for discovering, sharing, and enjoying recipes from around the world.</p>
        </div>
        <div>
          <h4 className="text-white font-bold mb-3">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/" className="hover:text-brand-light">Home</Link></li>
            <li><Link href="/browse" className="hover:text-brand-light">Browse Recipes</Link></li>
            <li><Link href="/login" className="hover:text-brand-light">Login</Link></li>
            <li><Link href="/register" className="hover:text-brand-light">Register</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-bold mb-3">Social</h4>
          <div className="flex gap-3">
            <a href="#" aria-label="Instagram" className="hover:text-brand-light"><FiInstagram size={20} /></a>
            <a href="#" aria-label="Twitter" className="hover:text-brand-light"><FiTwitter size={20} /></a>
            <a href="#" aria-label="Facebook" className="hover:text-brand-light"><FiFacebook size={20} /></a>
          </div>
        </div>
        <div>
          <h4 className="text-white font-bold mb-3">Contact</h4>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2"><FiMail /> hello@recipehub.com</li>
            <li className="flex items-center gap-2"><FiPhone /> +880 1234 567890</li>
            <li className="flex items-center gap-2"><FiMapPin /> Rangpur, Bangladesh</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-stone-800 py-4 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} RecipeHub. All rights reserved.
      </div>
    </footer>
  );
}
