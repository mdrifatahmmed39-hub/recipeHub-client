'use client';
import { useState, useEffect } from "react";
import api from "../../../lib/axios";
import { useAuth } from "../../../components/auth/AuthProvider";
import { showToast } from "../../../lib/sweetalert";
import { FiUser, FiMail, FiImage, FiAward } from "react-icons/fi";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setImage(user.image || "");
    }
  }, [user?.email]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/api/users/profile", { name, image });
      await refreshUser();
      showToast("Profile updated!", "success");
    } catch {
      showToast("Failed to update profile", "error");
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="w-full py-20 text-center text-stone-400">
        <div className="inline-block w-8 h-8 border-4 border-brand-dark border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl px-2 sm:px-4 md:px-0">
      <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold mb-6 sm:mb-8">Profile</h1>

      <div className="bg-white rounded-2xl sm:rounded-[2.5rem] shadow-xl border border-stone-100 p-5 sm:p-8 mb-6 sm:mb-8 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-4 sm:gap-6">
        <img
          src={user.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || "U")}&size=96&background=random`}
          alt={user.name}
          className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-4 border-brand-dark/20 shrink-0"
        />
        <div className="flex-1 min-w-0">
          <h2 className="text-xl sm:text-2xl font-extrabold truncate">{user.name || "—"}</h2>
          <div className="flex items-center justify-center sm:justify-start gap-2 text-stone-500 text-xs sm:text-sm mt-1 truncate">
            <FiMail size={13} className="shrink-0" />
            <span className="truncate">{user.email}</span>
          </div>
          <div className="mt-2">
            {user.isPremium ? (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-50 text-amber-600 text-xs font-extrabold border border-amber-200">
                <FiAward size={11} /> Premium Member
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-stone-100 text-stone-500 text-xs font-bold">
                Free Plan
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl sm:rounded-[2.5rem] shadow-xl border border-stone-100 p-5 sm:p-8">
        <h3 className="text-lg sm:text-xl font-extrabold mb-4 sm:mb-6">Edit Profile</h3>
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
          <div className="relative">
            <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              required
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-dark/20 text-sm"
            />
          </div>
          <div className="relative">
            <FiImage className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="Profile Image URL"
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-stone-50 border border-stone-200 focus:outline-none focus:ring-2 focus:ring-brand-dark/20 text-sm"
            />
          </div>
          {image && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-stone-50 border border-stone-100 overflow-hidden">
              <img
                src={image}
                alt="Preview"
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover border-2 border-stone-200 shrink-0"
                onError={(e) => { e.target.style.display = "none"; }}
              />
              <span className="text-xs text-stone-500 truncate min-w-0">{image}</span>
            </div>
          )}
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 sm:py-4 rounded-full bg-brand-dark text-white font-extrabold hover:bg-brand-light transition shadow-xl disabled:opacity-60 disabled:cursor-not-allowed text-sm sm:text-base"
          >
            {saving ? "Saving..." : "Update Profile"}
          </button>
        </form>
      </div>
    </div>
  );
}