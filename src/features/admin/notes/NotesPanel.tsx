import { useState } from 'react';
import { Query, createRow, deleteRow, updateRow } from '@/features/admin/dataService';
import { useRows } from '@/features/admin/useRows';
import { errMsg, fmtDateTime } from '@/features/admin/format';
import { Card, ErrorLine, btnDanger, btnGhost, btnPrimary, field } from '@/features/admin/ui';
import { TABLES } from '@/lib/constants';
import type { DailyNote } from '@/types';

const QUERIES = [Query.orderDesc('$createdAt'), Query.limit(200)];

export default function NotesPanel() {
  const { rows, loading, error, reload } = useRows<DailyNote>(TABLES.dailyNotes, QUERIES);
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
      await createRow(TABLES.dailyNotes, { content: text.trim(), status: 'en_cours' });
      setText('');
    });

  const group = (status: DailyNote['status'], title: string) => {
    const list = rows.filter((n) => n.status === status);
    return (
      <section className="space-y-2">
        <h3 className="font-display text-xl">{title} ({list.length})</h3>
        {list.map((n) => (
          <Card key={n.$id} className="flex items-start justify-between gap-3">
            <div>
              <p className="whitespace-pre-wrap">{n.content}</p>
              <p className="text-xs text-ink/70">{fmtDateTime(n.$createdAt)}</p>
            </div>
            <div className="flex shrink-0 flex-col gap-1">
              <button
                type="button"
                className={btnGhost}
                onClick={() => void run(() => updateRow(TABLES.dailyNotes, n.$id, { status: status === 'en_cours' ? 'complet' : 'en_cours' }))}
              >
                {status === 'en_cours' ? 'Marquer complet' : 'Rouvrir'}
              </button>
              <button type="button" className={btnDanger} onClick={() => window.confirm('Supprimer ce point ?') && void run(() => deleteRow(TABLES.dailyNotes, n.$id))}>
                Supprimer
              </button>
            </div>
          </Card>
        ))}
        {list.length === 0 && <p className="text-sm">Rien ici pour le moment.</p>}
      </section>
    );
  };

  return (
    <div className="space-y-4">
      <Card className="space-y-2">
        <p className="font-bold">Nouveau point : information à transmettre à Madame, réponse ou rappel à faire…</p>
        <textarea rows={2} className={field} value={text} onChange={(e) => setText(e.target.value)} />
        <button type="button" className={btnPrimary} onClick={() => void add()}>Ajouter</button>
      </Card>
      <ErrorLine text={error || err} />
      {loading ? <p className="font-bold">Chargement…</p> : (
        <>
          {group('en_cours', 'En cours')}
          {group('complet', 'Complets')}
        </>
      )}
    </div>
  );
}
