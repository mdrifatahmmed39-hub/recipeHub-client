'use client';
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "../../components/auth/AuthProvider";
import {
  FiGrid, FiBook, FiPlusCircle, FiHeart, FiShoppingBag,
  FiUser, FiAward, FiUsers, FiFlag, FiCreditCard, FiSettings,
} from "react-icons/fi";
import { staggerContainer, staggerItem, slideLeft, fadeUp } from "../../lib/motion";

const userNav = [
  { href: "/dashboard",             label: "Overview",          icon: FiGrid        },
  { href: "/dashboard/my-recipes",  label: "My Recipes",        icon: FiBook        },
  { href: "/dashboard/add-recipe",  label: "Add Recipe",        icon: FiPlusCircle  },
  { href: "/dashboard/favorites",   label: "Favorites",         icon: FiHeart       },
  { href: "/dashboard/purchased",   label: "Purchased Recipes", icon: FiShoppingBag },
  { href: "/dashboard/profile",     label: "Profile",           icon: FiUser        },
];

const adminNav = [
  { href: "/dashboard",                      label: "Overview",        icon: FiGrid        },
  { href: "/dashboard/admin/users",          label: "Manage Users",    icon: FiUsers       },
  { href: "/dashboard/admin/recipes",        label: "Manage Recipes",  icon: FiBook        },
  { href: "/dashboard/admin/reports",        label: "Reports",         icon: FiFlag        },
  { href: "/dashboard/admin/transactions",   label: "Transactions",    icon: FiCreditCard  },
  { href: "/dashboard/profile",              label: "Profile",         icon: FiUser        },
];

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const { user, loading } = useAuth();

  const isAdmin  = user?.role === "admin";
  const navItems = isAdmin ? adminNav : userNav;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-brand-dark border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 flex flex-col md:flex-row gap-8">

      <motion.aside
        className="md:w-64 shrink-0"
        variants={slideLeft}
        initial="hidden"
        animate="visible"
      >
        <motion.div
          variants={fadeUp}
          className={`rounded-[2rem] shadow-lg p-6 mb-4 flex items-center gap-4
            ${isAdmin
              ? "bg-gradient-to-br from-brand-dark to-brand-light text-white"
              : "bg-white border border-stone-100"}`}
        >
          <img
            src={user?.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "U")}&background=random`}
            alt={user?.name}
            className={`w-12 h-12 rounded-full object-cover border-2 ${isAdmin ? "border-white/30" : "border-brand-dark/20"}`}
          />
          <div className="min-w-0">
            <p className="font-extrabold truncate">{user?.name || "User"}</p>
            <p className={`text-xs truncate ${isAdmin ? "text-white/70" : "text-stone-400"}`}>{user?.email}</p>
            {isAdmin ? (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-white/90 mt-0.5">
                <FiSettings size={10} /> Administrator
              </span>
            ) : user?.isPremium ? (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 mt-0.5">
                <FiAward size={11} /> Premium
              </span>
            ) : null}
          </div>
        </motion.div>

        <motion.nav
          className="bg-white rounded-[2rem] shadow-lg border border-stone-100 overflow-hidden"
          variants={staggerContainer(0.06)}
          initial="hidden"
          animate="visible"
        >
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <motion.div key={href} variants={staggerItem}>
                <Link
                  href={href}
                  className={`flex items-center gap-3 px-5 py-3.5 text-sm font-semibold border-b border-stone-50 last:border-0 transition-colors
                    ${active
                      ? "bg-brand-dark text-white"
                      : "text-stone-600 hover:bg-stone-50 hover:text-brand-dark"
                    }`}
                >
                  <Icon size={16} />
                  {label}
                </Link>
              </motion.div>
            );
          })}
        </motion.nav>
      </motion.aside>

      <motion.main
        className="flex-1 min-w-0"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15, ease: "easeOut" }}
      >
        {children}
      </motion.main>
    </div>
  );
}
