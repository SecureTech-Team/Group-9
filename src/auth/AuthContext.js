import React, { createContext, useContext, useMemo, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem("auth_user");
    return raw ? JSON.parse(raw) : null;
  });

  const login = async ({ username, password }) => {
    // demo check
    if (username === "admin" && password === "admin123") {
      const u = { username };
      localStorage.setItem("auth_user", JSON.stringify(u));
      setUser(u);
      return { ok: true };
    }
    return { ok: false, message: "Incorrect username or password." };
  };

  const logout = () => {
    localStorage.removeItem("auth_user");
    setUser(null);
  };

  const value = useMemo(() => ({ user, login, logout }), [user]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
