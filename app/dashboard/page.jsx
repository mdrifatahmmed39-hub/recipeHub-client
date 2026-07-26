'use client';
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../components/auth/AuthProvider";
import api from "../../lib/axios";
import { showToast } from "../../lib/sweetalert";
import {
  FiBook, FiHeart, FiThumbsUp, FiAward,
  FiUsers, FiFlag, FiCreditCard, FiAlertCircle, FiTrendingUp,
} from "react-icons/fi";

function AdminOverview() {
  const [stats, setStats]   = useState({ totalUsers: 0, totalRecipes: 0, totalPremium: 0, totalReports: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/admin/overview")
      .then((r) => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const statCards = [
    { label: "Total Users",     value: stats.totalUsers,   icon: FiUsers,  color: "text-blue-500",   bg: "bg-blue-50"  },
    { label: "Total Recipes",   value: stats.totalRecipes, icon: FiBook,   color: "text-brand-dark", bg: "bg-stone-50" },
    { label: "Premium Members", value: stats.totalPremium, icon: FiAward,  color: "text-amber-500",  bg: "bg-amber-50" },
    { label: "Pending Reports", value: stats.totalReports, icon: FiFlag,   color: "text-red-500",    bg: "bg-red-50"   },
  ];

  const quickLinks = [
    { href: "/dashboard/admin/users",        label: "Manage Users",    icon: FiUsers,       desc: "View, block or unblock users"      },
    { href: "/dashboard/admin/recipes",      label: "Manage Recipes",  icon: FiBook,        desc: "Edit, delete or feature recipes"   },
    { href: "/dashboard/admin/reports",      label: "Reports",         icon: FiAlertCircle, desc: "Review and dismiss recipe reports"  },
    { href: "/dashboard/admin/transactions", label: "Transactions",    icon: FiTrendingUp,  desc: "Track payments and revenue"         },
  ];

  return (
    <div className="w-full">
      <h1 className="text-4xl font-extrabold mb-2">Admin Dashboard</h1>
      <p className="text-stone-500 mb-8">Platform management overview</p>

      {loading ? (
        <div className="py-10 text-center">
          <div className="inline-block w-8 h-8 border-4 border-brand-dark border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {statCards.map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className={`${bg} rounded-[2.5rem] p-7 shadow-md border border-stone-100`}>
              <Icon className={`${color} mb-3`} size={26} />
              <p className="text-xs font-bold uppercase tracking-wider text-stone-400">{label}</p>
              <p className="text-4xl font-extrabold mt-1">{value}</p>
            </div>
          ))}
        </div>
      )}

      <h2 className="text-xl font-extrabold mb-4">Quick Access</h2>
      <div className="grid md:grid-cols-2 gap-5">
        {quickLinks.map(({ href, label, icon: Icon, desc }) => (
          <Link key={href} href={href}
            className="flex items-start gap-4 bg-white rounded-3xl p-7 shadow-md hover:shadow-xl border border-stone-100 hover:-translate-y-1 transition-all group"
          >
            <div className="p-3 rounded-2xl bg-brand-dark/10 group-hover:bg-brand-dark/20 transition shrink-0">
              <Icon size={20} className="text-brand-dark" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold group-hover:text-brand-dark transition">{label}</h3>
              <p className="text-stone-500 text-sm mt-0.5">{desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function UserOverview() {
  const { user, refreshUser } = useAuth();
  const router = useRouter();
  const [stats, setStats]     = useState({ totalRecipes: 0, totalFavorites: 0, totalLikes: 0, isPremium: false });
  const [upgrading, setUpgrading] = useState(false);

  useEffect(() => {
    api.get("/api/dashboard/overview").then((r) => setStats(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("premium") === "success") {
      api.post("/api/payments/save", {})
        .then(() => {
          showToast("🎉 Premium activated!", "success");
          return Promise.all([
            api.get("/api/dashboard/overview").then((r) => setStats(r.data)),
            refreshUser(),
          ]);
        })
        .catch(() => showToast("Payment recorded", "info"))
        .finally(() => router.replace("/dashboard"));
    }
    if (params.get("premium") === "cancel") {
      showToast("Payment cancelled.", "info");
      router.replace("/dashboard");
    }
  }, []);

  const handleUpgrade = async () => {
    try {
      setUpgrading(true);
      const res = await api.post("/api/stripe/create-checkout-session", {});
      window.location.href = res.data.url;
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to start checkout", "error");
      setUpgrading(false);
    }
  };

  const isPremium = stats.isPremium || user?.isPremium;

  return (
    <div className="w-full">
      <h1 className="text-4xl font-extrabold mb-2">Dashboard</h1>
      <p className="text-stone-500 mb-8">
        Welcome back, <span className="font-bold text-stone-800">{user?.name || "Chef"}</span>
      </p>

      {isPremium && (
        <div className="mb-8 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-600 text-white font-extrabold shadow-lg">
          <FiAward /> Premium Member
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
        <div className="bg-white rounded-[2.5rem] p-7 shadow-xl border border-stone-100">
          <FiBook className="text-brand-dark mb-3" size={26} />
          <p className="text-xs font-bold uppercase tracking-wider text-stone-400">Recipes</p>
          <p className="text-4xl font-extrabold mt-1">{stats.totalRecipes}</p>
        </div>
        <div className="bg-white rounded-[2.5rem] p-7 shadow-xl border border-stone-100">
          <FiHeart className="text-red-400 mb-3" size={26} />
          <p className="text-xs font-bold uppercase tracking-wider text-stone-400">Favorites</p>
          <p className="text-4xl font-extrabold mt-1">{stats.totalFavorites}</p>
        </div>
        <div className="bg-white rounded-[2.5rem] p-7 shadow-xl border border-stone-100">
          <FiThumbsUp className="text-brand-dark mb-3" size={26} />
          <p className="text-xs font-bold uppercase tracking-wider text-stone-400">Likes Received</p>
          <p className="text-4xl font-extrabold mt-1">{stats.totalLikes}</p>
        </div>
        <div className="bg-gradient-to-br from-brand-dark to-brand-light rounded-[2.5rem] p-7 shadow-xl text-white">
          <FiAward className="mb-3" size={26} />
          <p className="text-xs font-bold uppercase tracking-wider">Membership</p>
          <p className="text-3xl font-extrabold mt-1 mb-3">{isPremium ? "Premium" : "Free"}</p>
          {!isPremium && (
            <button onClick={handleUpgrade} disabled={upgrading}
              className="px-4 py-2 rounded-full bg-white text-brand-dark text-sm font-extrabold hover:scale-105 transition-transform disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {upgrading ? "Redirecting…" : "Upgrade $9.99"}
            </button>
          )}
        </div>
      </div>

      <h2 className="text-xl font-extrabold mb-4">Quick Links</h2>
      <div className="grid md:grid-cols-3 gap-5">
        {[
          { href: "/dashboard/my-recipes",  title: "My Recipes",        desc: "View and manage your recipes"        },
          { href: "/dashboard/add-recipe",  title: "Add Recipe",        desc: "Share a new creation with the world" },
          { href: "/dashboard/favorites",   title: "Favorites",         desc: "Recipes you've saved"                },
          { href: "/dashboard/purchased",   title: "Purchased Recipes", desc: "Recipes you've bought"               },
          { href: "/dashboard/profile",     title: "Profile",           desc: "Update your name and photo"          },
        ].map(({ href, title, desc }) => (
          <Link key={href} href={href}
            className="block bg-white rounded-3xl p-7 shadow-md hover:shadow-xl border border-stone-100 hover:-translate-y-1 transition-all"
          >
            <h3 className="text-lg font-extrabold mb-1">{title}</h3>
            <p className="text-stone-500 text-sm">{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="w-full py-20 text-center">
        <div className="inline-block w-8 h-8 border-4 border-brand-dark border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return user?.role === "admin" ? <AdminOverview /> : <UserOverview />;
}
