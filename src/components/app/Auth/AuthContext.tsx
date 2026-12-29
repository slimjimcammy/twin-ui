import React, { createContext, useContext, useEffect, useState } from 'react';
import { API_URL } from "../../../config/api";
import { forgetUser, identifyUser, track } from "../../../config/analytics";

const clientID = "47435580368-kun141bomp4u15kh3lca2o6c28dkisol.apps.googleusercontent.com"
interface AuthContextType {
  isAuthenticated: boolean;
  user: any | null;
  loading: boolean;
  loginWithGoogle: () => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  user: null,
  loading: true,
  loginWithGoogle: () => {},
  logout: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

   useEffect(() => {
    (async () => {
    try {
      const res = await fetch(`${API_URL}/me`, {
        credentials: "include",
      });

      if (res.ok) {
        const data = await res.json();
        identifyUser(data.id);
        setUser(data);
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (err) {
      console.error("Auto login failed", err);
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
      })();
  }, []);
  

  const loginWithGoogle = () => {
  if (window.google) {
    window.google.accounts.id.initialize({
      client_id: clientID,
      callback: async (response) => {
        const res = await fetch(`${API_URL}/auth/google`, {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ id_token: response.credential }),
        });
        if (res.ok) {
        const data = await res.json();
        identifyUser(data.id);
        track("signed_in");
        setUser(data);
        setIsAuthenticated(true);
      } else {
        console.error("Login failed");
        setUser(null);
        setIsAuthenticated(false);
      }
      },
    });

    window.google.accounts.id.prompt();
  } else {
    console.error("Google script not loaded.");
  }
}

  const logout = async () => {
    // Only the server can remove the httpOnly login cookie.
    try {
      const res = await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error(`Logout failed: ${res.status}`);
    } catch (err) {
      console.error(err);
      alert("Could not log you out. Please try again.");
      return;
    }
    forgetUser();
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, loading, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
