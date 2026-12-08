import type { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/features/admin/auth/AuthProvider';

// Charge l'authentification uniquement pour les pages /admin (le site public n'en a pas besoin).
export function AdminRoot() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, loading, isAdmin, logout } = useAuth();
  if (loading) return <p className="p-8 text-center font-bold">Chargement…</p>;
  if (!user) return <Navigate to="/admin/login" replace />;
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md p-8 text-center">
        <p className="mb-4 font-bold">Ce compte n’a pas accès à l’espace administrateur.</p>
        <button type="button" onClick={() => void logout()} className="rounded-full bg-ink px-5 py-2.5 font-bold text-white">
          Se déconnecter
        </button>
      </div>
    );
  }
  return <>{children}</>;
}
