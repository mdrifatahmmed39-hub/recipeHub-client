'use client';
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { authClient } from "../../lib/auth-client";
import { fetchExpressUser } from "../../lib/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const { data: session, isPending: sessionLoading } = authClient.useSession();

  const [expressUser, setExpressUser] = useState(null);
  const [expressLoading, setExpressLoading] = useState(false);
  const jwtFetched = useRef(false);

  const baseUser = session?.user ?? null;

  const user = baseUser
    ? { ...baseUser, ...expressUser }
    : null;

  const loading = sessionLoading || expressLoading;

  useEffect(() => {
    if (baseUser?.email && !jwtFetched.current) {
      jwtFetched.current = true;
      setExpressLoading(true);
      fetchExpressUser(baseUser.email, baseUser.name || "", baseUser.image || "")
        .then((u) => { if (u) setExpressUser(u); })
        .finally(() => setExpressLoading(false));
    }
    if (!baseUser) {
      jwtFetched.current = false;
      setExpressUser(null);
    }
  }, [baseUser?.email]);

  const refreshUser = async () => {
    if (!baseUser?.email) return;
    const u = await fetchExpressUser(baseUser.email, baseUser.name || "", baseUser.image || "");
    if (u) setExpressUser(u);
  };

  const login = async (email, password) => {
    const { data, error } = await authClient.signIn.email({
      email,
      password,
      callbackURL: "/dashboard",
    });
    if (error) throw new Error(error.message || "Login failed");
    if (data?.user?.email) {
      const u = await fetchExpressUser(data.user.email, data.user.name || "", data.user.image || "");
      if (u) setExpressUser(u);
      jwtFetched.current = true;
    }
    return data;
  };

  const register = async ({ name, email, image, password }) => {
    const { data, error } = await authClient.signUp.email({
      name,
      email,
      password,
      image: image || "",
      callbackURL: "/login",
    });
    if (error) throw new Error(error.message || "Registration failed");
    return data;
  };

  const googleLogin = async () => {
    await authClient.signIn.social({
      provider: "google",
      callbackURL: "/dashboard",
    });
  };

  const logout = async () => {
    await authClient.signOut();
    const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    await fetch(`${API_URL}/api/auth/sign-out`, {
      method: "POST",
      credentials: "include",
    });
    setExpressUser(null);
    jwtFetched.current = false;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, googleLogin, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
