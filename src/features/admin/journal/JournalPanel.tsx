import { useMemo, useState } from 'react';
import { Query, createRow, deleteRow, listRows, updateRow } from '@/features/admin/dataService';
import { useRows } from '@/features/admin/useRows';
import { errMsg, fmtDayLong, fmtTime } from '@/features/admin/format';
import { Card, ErrorLine, btnDanger, btnGhost, btnPrimary, field } from '@/features/admin/ui';
import { TABLES } from '@/lib/constants';
import type { JournalDay, JournalNote } from '@/types';

const DAY_QUERIES = [Query.orderDesc('date'), Query.limit(100)];
const today = () => new Date().toLocaleDateString('sv-SE'); // AAAA-MM-JJ, à l'heure locale

// Notes d'une journée : on en ajoute au fil de l'eau tant que la journée est ouverte.
function DayNotes({ day }: { day: JournalDay }) {
  const queries = useMemo(() => [Query.equal('day_id', [day.$id]), Query.orderAsc('$createdAt'), Query.limit(200)], [day.$id]);
  const { rows, loading, error, reload } = useRows<JournalNote>(TABLES.journalNotes, queries);
  const [text, setText] = useState('');
  const [err, setErr] = useState('');

  const run = async (fn: () => Promise<unknown>) => {
    setErr('');
    try {
      await fn();
      await reload();
    } catch (e) {
      setErr(errMsg(e));
    }
  };

  const add = () =>
    text.trim() &&
    run(async () => {
      await createRow(TABLES.journalNotes, { day_id: day.$id, content: text.trim() });
      setText('');
    });

  return (
    <div className="mt-3 space-y-2 border-t border-brand-soft pt-3">
      {loading && <p className="text-sm font-bold">Chargement…</p>}
      {!loading && rows.length === 0 && <p className="text-sm">Aucune note pour cette journée.</p>}
      {rows.map((n) => (
        <div key={n.$id} className="flex items-start justify-between gap-3 rounded-xl bg-brand-mist p-3">
          <div>
            <p className="whitespace-pre-wrap">{n.content}</p>
            <p className="text-xs text-ink/70">{fmtTime(n.$createdAt)}</p>
          </div>
          {!day.closed && (
            <button type="button" aria-label="Supprimer la note" className="shrink-0 text-lg font-bold text-berry" onClick={() => void run(() => deleteRow(TABLES.journalNotes, n.$id))}>
              ×
            </button>
          )}
        </div>
      ))}
      {!day.closed && (
        <div className="space-y-1">
          <textarea rows={2} className={field} placeholder="Ajouter une note à cette journée…" value={text} onChange={(e) => setText(e.target.value)} />
          <button type="button" className={btnPrimary} onClick={() => void add()}>Ajouter la note</button>
        </div>
      )}
      <ErrorLine text={error || err} />
    </div>
  );
}

function DayCard({ day, defaultOpen, onChanged }: { day: JournalDay; defaultOpen: boolean; onChanged: () => void }) {
  const [open, setOpen] = useState(defaultOpen);
  const [err, setErr] = useState('');

  const run = async (fn: () => Promise<unknown>) => {
    setErr('');
    try {
      await fn();
      onChanged();
    } catch (e) {
      setErr(errMsg(e));
    }
  };

  const removeDay = () =>
    window.confirm('Supprimer cette journée et toutes ses notes ?') &&
    void run(async () => {
      const notes = await listRows<JournalNote>(TABLES.journalNotes, [Query.equal('day_id', [day.$id]), Query.limit(500)]);
      for (const n of notes) await deleteRow(TABLES.journalNotes, n.$id);
      await deleteRow(TABLES.journalDays, day.$id);
    });

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" onClick={() => setOpen(!open)} className="text-left" aria-expanded={open}>
          <span className="font-display text-xl capitalize">{fmtDayLong(day.date)}</span>
          <span className={`ml-2 rounded-full px-3 py-1 text-xs font-bold ${day.closed ? 'bg-brand-soft' : 'bg-sun'}`}>
            {day.closed ? 'Clôturée' : 'En cours'}
          </span>
        </button>
        <div className="flex gap-2">
          <button type="button" className={btnGhost} onClick={() => void run(() => updateRow(TABLES.journalDays, day.$id, { closed: !day.closed }))}>
            {day.closed ? 'Rouvrir' : 'Clôturer'}
          </button>
          <button type="button" className={btnDanger} onClick={removeDay}>Supprimer</button>
        </div>
      </div>
      {open && <DayNotes day={day} />}
      <ErrorLine text={err} />
    </Card>
  );
}

export default function JournalPanel() {
  const { rows, loading, error, reload } = useRows<JournalDay>(TABLES.journalDays, DAY_QUERIES);
  const [date, setDate] = useState(today());
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  // Une nouvelle journée clôture automatiquement celle qui était ouverte.
  const openNew = async () => {
    if (!date) return setErr('Choisissez la date de la journée.');
    setBusy(true);
    setErr('');
    try {
      for (const d of rows.filter((r) => !r.closed)) await updateRow(TABLES.journalDays, d.$id, { closed: true });
      await createRow(TABLES.journalDays, { date, closed: false });
      await reload();
    } catch (e) {
      setErr(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const current = rows.filter((d) => !d.closed);
  const past = rows.filter((d) => d.closed);

  return (
    <div className="space-y-4">
      <Card className="space-y-2">
        <p className="font-bold">Nouvelle journée</p>
        <p className="text-sm">Ouvrir une nouvelle journée clôture celle qui est en cours. Vous pourrez toujours la relire ou la rouvrir.</p>
        <div className="flex flex-wrap gap-2">
          <input type="date" className={`${field} w-auto`} value={date} onChange={(e) => setDate(e.target.value)} />
          <button type="button" disabled={busy} className={btnPrimary} onClick={() => void openNew()}>
            Ouvrir une nouvelle journée
          </button>
        </div>
      </Card>
      <ErrorLine text={error || err} />
      {loading && <p className="font-bold">Chargement…</p>}
      {current.map((d) => <DayCard key={d.$id} day={d} defaultOpen onChanged={() => void reload()} />)}
      {past.length > 0 && <h3 className="font-display text-xl">Journées précédentes</h3>}
      {past.map((d) => <DayCard key={d.$id} day={d} defaultOpen={false} onChanged={() => void reload()} />)}
      {!loading && rows.length === 0 && !error && <p>Aucune journée pour le moment. Ouvrez la première ci-dessus.</p>}
    </div>
  );
}
