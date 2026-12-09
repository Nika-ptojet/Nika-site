import { useState } from 'react';
import { AGENT_READ, Query, createRow, deleteRow, updateRow } from '@/features/admin/dataService';
import { useRows } from '@/features/admin/useRows';
import { errMsg, fmtDateTime } from '@/features/admin/format';
import { Card, ErrorLine, btnDanger, btnGhost, btnPrimary, field } from '@/features/admin/ui';
import { TABLES } from '@/lib/constants';
import type { Appointment } from '@/types';

const QUERIES = [Query.orderAsc('scheduled_at'), Query.limit(200)];

function Item({ a, onChange, setErr }: { a: Appointment; onChange: () => void; setErr: (s: string) => void }) {
  const [note, setNote] = useState(a.note ?? '');
  const late = !a.done && new Date(a.scheduled_at).getTime() < Date.now();

  const run = async (fn: () => Promise<unknown>) => {
    setErr('');
    try {
      await fn();
      onChange();
    } catch (e) {
      setErr(errMsg(e));
    }
  };

  return (
    <Card className={late ? 'border-berry' : ''}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-bold">{a.title}</p>
          <p className={`text-sm ${late ? 'font-bold text-berry' : ''}`}>
            {fmtDateTime(a.scheduled_at)}
            {late && ' · en retard'}
          </p>
          {(a.client_name || a.location) && <p className="text-sm">{[a.client_name, a.location].filter(Boolean).join(' · ')}</p>}
        </div>
        <div className="flex shrink-0 flex-col gap-1">
          <button type="button" className={a.done ? btnGhost : btnPrimary} onClick={() => void run(() => updateRow(TABLES.appointments, a.$id, { done: !a.done }))}>
            {a.done ? 'Rouvrir' : 'Marquer fait'}
          </button>
          <button
            type="button"
            className={btnGhost}
            onClick={() =>
              void run(() => updateRow(TABLES.appointments, a.$id, { visible_to_agents: !a.visible_to_agents }, a.visible_to_agents ? [] : AGENT_READ))
            }
          >
            {a.visible_to_agents ? 'Visible agents ✓' : 'Partager aux agents'}
          </button>
          <button type="button" className={btnDanger} onClick={() => window.confirm('Supprimer ?') && void run(() => deleteRow(TABLES.appointments, a.$id))}>
            Supprimer
          </button>
        </div>
      </div>
      <textarea
        rows={2}
        className={`${field} mt-2`}
        placeholder="Note (enregistrée en quittant le champ)"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        onBlur={() => note !== (a.note ?? '') && void run(() => updateRow(TABLES.appointments, a.$id, { note }))}
      />
    </Card>
  );
}

export default function AppointmentsPanel() {
  const { rows, loading, error, reload } = useRows<Appointment>(TABLES.appointments, QUERIES);
  const [title, setTitle] = useState('');
  const [client, setClient] = useState('');
  const [place, setPlace] = useState('');
  const [share, setShare] = useState(false);
  const [when, setWhen] = useState('');
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');

  const add = async () => {
    if (!title.trim() || !when) return setErr('Le titre et la date sont obligatoires.');
    setErr('');
    try {
      await createRow(TABLES.appointments, {
        title: title.trim(),
        scheduled_at: new Date(when).toISOString(),
        done: false,
        visible_to_agents: share,
        ...(client.trim() && { client_name: client.trim() }),
        ...(place.trim() && { location: place.trim() }),
        ...(note.trim() && { note: note.trim() }),
      }, share ? AGENT_READ : undefined);
      setTitle(''); setClient(''); setPlace(''); setWhen(''); setNote(''); setShare(false);
      await reload();
    } catch (e) {
      setErr(errMsg(e));
    }
  };

  const upcoming = rows.filter((a) => !a.done);
  const done = rows.filter((a) => a.done).reverse();

  return (
    <div className="space-y-4">
      <Card className="space-y-2">
        <p className="font-bold">Nouvelle prestation ou rappel</p>
        <input className={field} placeholder="Titre (ex. Décoration salle, rappeler la cliente…)" value={title} onChange={(e) => setTitle(e.target.value)} />
        <div className="grid gap-2 md:grid-cols-3">
          <input type="datetime-local" className={field} value={when} onChange={(e) => setWhen(e.target.value)} />
          <input className={field} placeholder="Client (facultatif)" value={client} onChange={(e) => setClient(e.target.value)} />
          <input className={field} placeholder="Lieu (facultatif)" value={place} onChange={(e) => setPlace(e.target.value)} />
        </div>
        <textarea rows={2} className={field} placeholder="Note (facultatif)" value={note} onChange={(e) => setNote(e.target.value)} />
        <label className="flex items-center gap-2 text-sm font-bold">
          <input type="checkbox" className="h-4 w-4 accent-brand-deep" checked={share} onChange={(e) => setShare(e.target.checked)} />
          Visible par les agents de terrain
        </label>
        <button type="button" className={btnPrimary} onClick={() => void add()}>Ajouter</button>
      </Card>
      <ErrorLine text={error || err} />
      {loading ? <p className="font-bold">Chargement…</p> : (
        <>
          <section className="space-y-2">
            <h3 className="font-display text-xl">À venir ({upcoming.length})</h3>
            {upcoming.map((a) => <Item key={a.$id} a={a} onChange={() => void reload()} setErr={setErr} />)}
            {upcoming.length === 0 && <p className="text-sm">Rien de prévu.</p>}
          </section>
          <section className="space-y-2">
            <h3 className="font-display text-xl">Faits ({done.length})</h3>
            {done.map((a) => <Item key={a.$id} a={a} onChange={() => void reload()} setErr={setErr} />)}
          </section>
        </>
      )}
    </div>
  );
}
