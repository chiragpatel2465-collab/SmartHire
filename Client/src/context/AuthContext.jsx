import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token , setToken] = useState(localStorage.getItem("token"));

 

  const register = async (data) => {
    try {
    const response = await api.post("/auth/register", data);
    setToken(response.data.token);
    localStorage.setItem("token", response.data.token);
    setUser(response.data.user);
    return { success: true, user: response.data.user };
} catch (error) {
    return { success: false, error };
}
  };

  const login = async (data) => {
    try{
      const response = await api.post("/auth/login", data)
      setToken(response.data.token);
      localStorage.setItem("token", response.data.token);
      setUser(response.data.user)
      return { success: true, user: response.data.user };
    }catch(error){
      return { success: false, error }
    }
};

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setToken(null);
  };

  const fetchCurrentUser = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      return;
    }
    try{
      const response = await api.get("/auth/me")
      setUser(response.data.user)
    }catch(error){
      localStorage.removeItem("token");
      setUser(null);
      setToken(null)
    }
  };

   useEffect(() => {
    fetchCurrentUser().then(() => setLoading(false));
  }, []);
  return (
    <AuthContext.Provider
      value={{ user, register, login, logout, fetchCurrentUser , loading , token }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
