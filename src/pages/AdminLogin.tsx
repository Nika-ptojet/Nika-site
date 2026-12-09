import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import Logo from '@/components/brand/Logo';
import { useAuth } from '@/features/admin/auth/AuthProvider';
import { ErrorLine, btnPrimary, field } from '@/features/admin/ui';

export default function AdminLogin() {
  const { user, isAdmin, isAgent, login, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  if (!loading && user && isAdmin) return <Navigate to="/admin" replace />;
  if (!loading && user && isAgent) return <Navigate to="/agent" replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      await login(email.trim(), password);
    } catch {
      setErr('Connexion impossible : vérifiez l’e-mail et le mot de passe.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex h-[100dvh] items-center justify-center overflow-y-auto bg-brand-mist p-4">
      <form onSubmit={(e) => void submit(e)} className="w-full max-w-sm space-y-3 rounded-3xl bg-white p-6 shadow-lg">
        <Logo />
        <h1 className="font-display text-2xl">Connexion</h1>
        <input type="email" required autoComplete="username" className={field} placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="password" required autoComplete="current-password" className={field} placeholder="Mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} />
        <ErrorLine text={err} />
        <button type="submit" disabled={busy} className={`${btnPrimary} w-full py-3`}>
          {busy ? 'Connexion…' : 'Se connecter'}
        </button>
        {user && !isAdmin && !isAgent && <p className="text-sm font-bold text-berry">Ce compte n’a ni le label « admin » ni le label « agent ».</p>}
      </form>
    </div>
  );
}
