import { useState } from 'react';
import { Query, deleteRow } from '@/features/admin/dataService';
import { useRows } from '@/features/admin/useRows';
import { errMsg, fmtDateTime } from '@/features/admin/format';
import { Card, ErrorLine, btnDanger } from '@/features/admin/ui';
import { TABLES } from '@/lib/constants';
import type { Suggestion } from '@/types';

const QUERIES = [Query.orderDesc('$createdAt'), Query.limit(100)];

export default function SuggestionsPanel() {
  const { rows, loading, error, reload } = useRows<Suggestion>(TABLES.suggestions, QUERIES);
  const [err, setErr] = useState('');

  const remove = async (id: string) => {
    if (!window.confirm('Supprimer cette suggestion ?')) return;
    try {
      await deleteRow(TABLES.suggestions, id);
      await reload();
    } catch (e) {
      setErr(errMsg(e));
    }
  };

  return (
    <div className="space-y-3">
      <ErrorLine text={error || err} />
      {loading && <p className="font-bold">Chargement…</p>}
      {!loading && rows.length === 0 && !error && <p>Aucune suggestion pour le moment.</p>}
      {rows.map((s) => (
        <Card key={s.$id} className="flex items-start justify-between gap-3">
          <div>
            <p className="whitespace-pre-wrap">{s.message}</p>
            <p className="text-xs text-ink/70">
              {[s.name, s.contact].filter(Boolean).join(' · ') || 'Anonyme'} · {fmtDateTime(s.$createdAt)}
            </p>
          </div>
          <button type="button" className={btnDanger} onClick={() => void remove(s.$id)}>
            Supprimer
          </button>
        </Card>
      ))}
    </div>
  );
}
