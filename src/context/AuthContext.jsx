import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const t = localStorage.getItem("fitnova_token");
    const u = localStorage.getItem("fitnova_user");
    if (t && u) { setToken(t); setUser(JSON.parse(u)); }
  }, []);

  const saveAuth = (tokenVal, userVal) => {
    localStorage.setItem("fitnova_token", tokenVal);
    localStorage.setItem("fitnova_user", JSON.stringify(userVal));
    setToken(tokenVal);
    setUser(userVal);
  };

  const logout = () => {
    localStorage.removeItem("fitnova_token");
    localStorage.removeItem("fitnova_user");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, saveAuth, logout, isLoggedIn: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
