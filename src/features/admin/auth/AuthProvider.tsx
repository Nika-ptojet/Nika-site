import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Models } from 'appwrite';
import { account } from '@/lib/appwrite';

type User = Models.User<Models.Preferences>;

interface AuthCtx {
  user: User | null;
  loading: boolean;
  isAdmin: boolean; // utilisateur portant le label "admin" dans Appwrite
  isAgent: boolean; // utilisateur portant le label "agent" (lecture des prestations partagées)
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    account
      .get()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    try {
      await account.deleteSession({ sessionId: 'current' }); // évite l'erreur « session déjà active »
    } catch {
      /* pas de session : normal */
    }
    await account.createEmailPasswordSession({ email, password });
    setUser(await account.get());
  };

  const logout = async () => {
    try {
      await account.deleteSession({ sessionId: 'current' });
    } catch {
      /* déjà déconnecté */
    }
    setUser(null);
  };

  const isAdmin = !!user?.labels?.includes('admin');
  const isAgent = !!user?.labels?.includes('agent');
  return <Ctx.Provider value={{ user, loading, isAdmin, isAgent, login, logout }}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth doit être utilisé dans <AuthProvider>');
  return ctx;
}
