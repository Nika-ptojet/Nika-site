import type { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/features/admin/auth/AuthProvider';

// Charge l'authentification uniquement pour /admin et /agent (le site public n'en a pas besoin).
export function AdminRoot() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
}

function NoAccess({ text }: { text: string }) {
  const { logout } = useAuth();
  return (
    <div className="mx-auto max-w-md p-8 text-center">
      <p className="mb-4 font-bold">{text}</p>
      <button type="button" onClick={() => void logout()} className="rounded-full bg-ink px-5 py-2.5 font-bold text-white">
        Se déconnecter
      </button>
    </div>
  );
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, loading, isAdmin, isAgent } = useAuth();
  if (loading) return <p className="p-8 text-center font-bold">Chargement…</p>;
  if (!user) return <Navigate to="/admin/login" replace />;
  if (isAgent && !isAdmin) return <Navigate to="/agent" replace />;
  if (!isAdmin) return <NoAccess text="Ce compte n’a pas accès à l’espace administrateur." />;
  return <>{children}</>;
}

/** Espace agent : accessible aux agents (et à l'administratrice, pour voir ce que les agents voient). */
export function RequireAgent({ children }: { children: ReactNode }) {
  const { user, loading, isAdmin, isAgent } = useAuth();
  if (loading) return <p className="p-8 text-center font-bold">Chargement…</p>;
  if (!user) return <Navigate to="/agent/login" replace />;
  if (!isAgent && !isAdmin) return <NoAccess text="Ce compte n’a pas accès à l’espace agent." />;
  return <>{children}</>;
}
