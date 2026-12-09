import Logo from '@/components/brand/Logo';
import { useAuth } from '@/features/admin/auth/AuthProvider';
import { Query } from '@/features/admin/dataService';
import { useRows } from '@/features/admin/useRows';
import { fmtDateTime } from '@/features/admin/format';
import { Card, ErrorLine, btnGhost } from '@/features/admin/ui';
import { TABLES } from '@/lib/constants';
import type { Appointment } from '@/types';

// Seules les prestations partagées par l'administratrice sont lisibles ici (droit de lecture au niveau de chaque ligne).
const QUERIES = [Query.equal('visible_to_agents', [true]), Query.orderAsc('scheduled_at'), Query.limit(200)];

function Item({ a }: { a: Appointment }) {
  return (
    <Card className={a.done ? 'opacity-60' : ''}>
      <p className="font-bold">{a.title}</p>
      <p className="text-sm font-bold text-brand-deep">{fmtDateTime(a.scheduled_at)}</p>
      {a.location && <p className="text-sm">Lieu : {a.location}</p>}
      {a.client_name && <p className="text-sm">Client : {a.client_name}</p>}
    </Card>
  );
}

export default function AgentHome() {
  const { user, logout } = useAuth();
  const { rows, loading, error } = useRows<Appointment>(TABLES.appointments, QUERIES, 60_000);
  const upcoming = rows.filter((a) => !a.done);
  const done = rows.filter((a) => a.done).reverse();

  return (
    <div className="h-[100dvh] overflow-y-auto bg-brand-mist">
      <header className="sticky top-0 z-10 border-b-2 border-brand-soft bg-white px-4 py-3">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <Logo />
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden md:inline">{user?.email}</span>
            <button type="button" className={btnGhost} onClick={() => void logout()}>Déconnexion</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-2xl space-y-3 p-4">
        <h1 className="font-display text-2xl">Prestations à venir</h1>
        <ErrorLine text={error} />
        {loading && <p className="font-bold">Chargement…</p>}
        {!loading && upcoming.length === 0 && !error && <p>Aucune prestation partagée pour le moment.</p>}
        {upcoming.map((a) => <Item key={a.$id} a={a} />)}
        {done.length > 0 && <h2 className="pt-2 font-display text-xl">Déjà réalisées</h2>}
        {done.map((a) => <Item key={a.$id} a={a} />)}
      </main>
    </div>
  );
}
