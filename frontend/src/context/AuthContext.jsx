// Contexte d'authentification administrateur.
import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { tokenStorage } from '../services/api.js';
import * as authService from '../services/authService.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  // Une session existante doit être revalidée auprès de l'API avant d'afficher l'admin.
  const [loading, setLoading] = useState(() => Boolean(tokenStorage.get()));

  useEffect(() => {
    if (!tokenStorage.get()) {
      setLoading(false);
      return undefined;
    }

    let active = true;

    authService
      .getMe()
      .then((profile) => {
        if (active) setAdmin(profile);
      })
      .catch(() => {
        tokenStorage.clear();
        if (active) setAdmin(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Jeton expiré détecté par l'intercepteur Axios (401) : on vide la session locale.
  useEffect(() => {
    const handleUnauthorized = () => setAdmin(null);
    window.addEventListener('mhdp:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('mhdp:unauthorized', handleUnauthorized);
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await authService.login(email, password);
    tokenStorage.set(data.token);
    setAdmin(data.admin);
    return data.admin;
  }, []);

  const logout = useCallback(() => {
    tokenStorage.clear();
    setAdmin(null);
  }, []);

  // Recharge le profil depuis l'API (apres modification nom/email/photo).
  const refresh = useCallback(async () => {
    const profile = await authService.getMe();
    setAdmin(profile);
    return profile;
  }, []);

  const value = useMemo(
    () => ({ admin, loading, isAuthenticated: Boolean(admin), login, logout, refresh }),
    [admin, loading, login, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
