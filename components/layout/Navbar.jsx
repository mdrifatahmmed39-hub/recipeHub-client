'use client';
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "../auth/AuthProvider";
import { FiMenu, FiX, FiSun, FiMoon } from "react-icons/fi";

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.contains("dark");
    if (isDark) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setDark(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setDark(true);
    }
  };

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const linkCls = (href) =>
    `transition-colors font-medium text-sm ${
      isActive(href)
        ? "text-brand-dark font-extrabold underline underline-offset-4 decoration-2"
        : "text-stone-600 hover:text-brand-dark"
    }`;

  return (
    <nav className="sticky top-0 z-50 border-b shadow-sm" style={{ backdropFilter: "blur(12px)" }}>
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">

        <Link href="/" className="text-2xl font-extrabold tracking-tight text-brand-dark hover:text-brand-light transition-colors">
          RecipeHub
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-6">
          <Link href="/" className={linkCls("/")}>Home</Link>
          <Link href="/browse" className={linkCls("/browse")}>Browse</Link>

          {user ? (
            <>
              <Link href="/dashboard" className={linkCls("/dashboard")}>Dashboard</Link>
              <button onClick={logout} className="text-sm font-medium text-red-500 hover:text-red-400 transition-colors">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className={linkCls("/login")}>Login</Link>
              <Link href="/register" className={`px-4 py-2 rounded-full text-sm font-extrabold transition ${isActive("/register") ? "bg-brand-light text-white" : "bg-brand-dark text-white hover:bg-brand-light"}`}>
                Register
              </Link>
            </>
          )}

          <button onClick={toggleTheme} className="p-2 rounded-full bg-stone-100 hover:bg-stone-200 transition" aria-label="Toggle theme">
            {dark ? <FiSun size={16} className="text-amber-400" /> : <FiMoon size={16} className="text-stone-600" />}
          </button>
        </div>

        {/* Mobile */}
        <div className="md:hidden flex items-center gap-2">
          <button onClick={toggleTheme} className="p-2 rounded-full bg-stone-100 hover:bg-stone-200 transition" aria-label="Toggle theme">
            {dark ? <FiSun size={16} className="text-amber-400" /> : <FiMoon size={16} className="text-stone-600" />}
          </button>
          <button onClick={() => setOpen(!open)} className="p-2">
            {open ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t px-4 py-4 space-y-3 shadow-lg">
          {[{href:"/",label:"Home"},{href:"/browse",label:"Browse"}].map(({href,label}) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}
              className={`block font-medium ${isActive(href) ? "text-brand-dark font-extrabold" : "text-stone-700"}`}>
              {label}
            </Link>
          ))}
          {user ? (
            <>
              <Link href="/dashboard" onClick={() => setOpen(false)}
                className={`block font-medium ${isActive("/dashboard") ? "text-brand-dark font-extrabold" : "text-stone-700"}`}>
                Dashboard
              </Link>
              <button onClick={() => { logout(); setOpen(false); }} className="block text-red-500 font-medium">
                Logout
              </button>
            </>
          ) : (
            <>
              {[{href:"/login",label:"Login"},{href:"/register",label:"Register"}].map(({href,label}) => (
                <Link key={href} href={href} onClick={() => setOpen(false)}
                  className={`block font-medium ${isActive(href) ? "text-brand-dark font-extrabold" : "text-stone-700"}`}>
                  {label}
                </Link>
              ))}
            </>
          )}
        </div>
      )}
    </nav>
  );
}
