// context/AuthContext.jsx: login state the whole app can use
import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/api";

const AuthContext = createContext(null); // 1. create the context

const readSavedUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user")); // null if nothing saved
  } catch {
    return null; // saved value was broken
  }
};

export function AuthProvider({ children }) {
  // 2. useState remembers the user (restored after a page refresh)
  const [user, setUser] = useState(readSavedUser);

  // 3. useEffect: whenever user changes, save it, or clear it on logout
  useEffect(() => {
    if (user) localStorage.setItem("user", JSON.stringify(user));
    else localStorage.removeItem("user");
  }, [user]);

  const saveSession = (data) => {
    localStorage.setItem("token", data.token); // used by the Axios interceptor
    setUser(data.user); // every useAuth() component re-renders
  };

  const login = async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    saveSession(res.data);
  };

  const register = async (name, email, password) => {
    const res = await api.post("/auth/register", { name, email, password });
    saveSession(res.data);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, login, register, logout }}>{children}</AuthContext.Provider>;
}

// 4. our custom hook: const { user } = useAuth();
export const useAuth = () => useContext(AuthContext);
