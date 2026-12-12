import { useMemo, useState } from 'react';
import { Query, createRow, deleteRow } from '@/features/admin/dataService';
import { useRows } from '@/features/admin/useRows';
import { errMsg, fmtDateTime, fmtMoney } from '@/features/admin/format';
import { Card, ErrorLine, btnDanger, btnGhost, btnPrimary, field } from '@/features/admin/ui';
import { requestTitle } from '@/features/request/labels';
import { TABLES } from '@/lib/constants';
import type { CashEntry, ServiceRequest } from '@/types';

// Limite volontaire : les 1000 opérations les plus récentes (largement suffisant pour des années d'activité courante).
const CASH_QUERIES = [Query.orderDesc('date'), Query.limit(1000)];
const REQUEST_QUERIES = [Query.orderDesc('$createdAt'), Query.limit(100)];

const METHODS: Record<string, string> = { especes: 'Espèces', mobile_money: 'Mobile money', virement: 'Virement', autre: 'Autre' };

const nowLocal = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
const monthOf = (iso: string) => new Date(iso).toLocaleDateString('sv-SE').slice(0, 7); // AAAA-MM, heure locale
const sum = (list: CashEntry[], type: CashEntry['type']) => list.filter((e) => e.type === type).reduce((s, e) => s + e.amount, 0);

function csvCell(v: string | number) {
  return `"${String(v).replace(/"/g, '""')}"`;
}

/** Fichier lisible par Excel (séparateur « ; », accents conservés). */
function downloadCsv(list: CashEntry[], filename: string) {
  const head = ['Date', 'Motif', 'Client', 'Mode de paiement', 'Entrée (F)', 'Sortie (F)', 'Note'];
  const lines = list
    .slice()
    .reverse()
    .map((e) =>
      [
        fmtDateTime(e.date),
        e.reason,
        e.client_name ?? '',
        METHODS[e.payment_method ?? 'especes'] ?? '',
        e.type === 'entree' ? e.amount : '',
        e.type === 'sortie' ? e.amount : '',
        e.note ?? '',
      ]
        .map(csvCell)
        .join(';'),
    );
  const blob = new Blob(['\ufeff' + [head.map(csvCell).join(';'), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function AddForm({ requests, onDone }: { requests: ServiceRequest[]; onDone: () => void }) {
  const [type, setType] = useState<CashEntry['type']>('entree');
  const [amount, setAmount] = useState('');
  const [when, setWhen] = useState(nowLocal());
  const [reason, setReason] = useState('');
  const [requestId, setRequestId] = useState('');
  const [method, setMethod] = useState('especes');
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const linked = requests.find((r) => r.$id === requestId);

  const pickRequest = (id: string) => {
    setRequestId(id);
    const r = requests.find((x) => x.$id === id);
    if (r && !reason.trim()) setReason(`Prestation : ${requestTitle(r)}`);
  };

  const save = async () => {
    const value = Math.round(Number(amount.replace(/\s/g, '').replace(',', '.')));
    if (!Number.isFinite(value) || value <= 0) return setErr('Indiquez un montant supérieur à 0.');
    if (!reason.trim()) return setErr('Indiquez le motif (provenance ou raison).');
    if (!when) return setErr('Indiquez la date.');
    setBusy(true);
    setErr('');
    try {
      await createRow(TABLES.cashEntries, {
        type,
        amount: value,
        reason: reason.trim().slice(0, 300),
        date: new Date(when).toISOString(),
        payment_method: method,
        ...(linked && { request_id: linked.$id, client_name: linked.client_name }),
        ...(note.trim() && { note: note.trim().slice(0, 1000) }),
      });
      onDone();
    } catch (e) {
      setErr(errMsg(e));
      setBusy(false);
    }
  };

  return (
    <Card className="space-y-2">
      <div className="flex gap-2">
        <button type="button" onClick={() => setType('entree')} className={type === 'entree' ? btnPrimary : btnGhost}>
          + Entrée d’argent
        </button>
        <button type="button" onClick={() => setType('sortie')} className={type === 'sortie' ? `${btnPrimary} bg-berry` : btnGhost}>
          − Sortie d’argent
        </button>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <input className={field} inputMode="numeric" placeholder="Montant en F CFA" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <input type="datetime-local" className={field} value={when} onChange={(e) => setWhen(e.target.value)} />
      </div>
      <select className={field} value={requestId} onChange={(e) => pickRequest(e.target.value)}>
        <option value="">Prestation liée (facultatif)</option>
        {requests.map((r) => (
          <option key={r.$id} value={r.$id}>
            {r.client_name} — {requestTitle(r)}
          </option>
        ))}
      </select>
      <input
        className={field}
        placeholder={type === 'entree' ? 'Motif / provenance (ex. acompte décoration mariage)' : 'Motif (ex. achat de ballons)'}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
      />
      <select className={field} value={method} onChange={(e) => setMethod(e.target.value)}>
        {Object.entries(METHODS).map(([k, v]) => (
          <option key={k} value={k}>{v}</option>
        ))}
      </select>
      <textarea rows={2} className={field} placeholder="Note (facultatif)" value={note} onChange={(e) => setNote(e.target.value)} />
      <ErrorLine text={err} />
      <button type="button" disabled={busy} onClick={() => void save()} className={btnPrimary}>
        {busy ? 'Enregistrement…' : 'Enregistrer'}
      </button>
    </Card>
  );
}

export default function CashPanel() {
  const { rows, loading, error, reload } = useRows<CashEntry>(TABLES.cashEntries, CASH_QUERIES);
  const { rows: requests } = useRows<ServiceRequest>(TABLES.requests, REQUEST_QUERIES);
  const [month, setMonth] = useState(monthOf(new Date().toISOString())); // '' = toute la période
  const [adding, setAdding] = useState(false);
  const [err, setErr] = useState('');

  const shown = useMemo(() => (month ? rows.filter((e) => monthOf(e.date) === month) : rows), [rows, month]);
  const totalIn = sum(shown, 'entree');
  const totalOut = sum(shown, 'sortie');
  const balanceAll = sum(rows, 'entree') - sum(rows, 'sortie');

  const remove = async (e: CashEntry) => {
    if (!window.confirm(`Supprimer cette opération (${fmtMoney(e.amount)}) ?`)) return;
    try {
      await deleteRow(TABLES.cashEntries, e.$id);
      await reload();
    } catch (x) {
      setErr(errMsg(x));
    }
  };

  return (
    <div className="space-y-4">
      <Card className="bg-brand-deep text-white">
        <p className="text-sm">Solde actuel de la caisse (toutes les opérations)</p>
        <p className="font-display text-3xl">{fmtMoney(balanceAll)}</p>
      </Card>

      <div className="flex flex-wrap items-center gap-2">
        <input type="month" className={`${field} w-auto`} value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Mois affiché" />
        <button type="button" className={month ? btnGhost : btnPrimary} onClick={() => setMonth('')}>Tout afficher</button>
        <button type="button" className={`${btnGhost} ml-auto`} disabled={shown.length === 0} onClick={() => downloadCsv(shown, `caisse-${month || 'tout'}.csv`)}>
          Exporter (Excel)
        </button>
        <button type="button" className={`${btnPrimary} bg-ink`} onClick={() => setAdding(!adding)}>
          + Nouvelle opération
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <Card><p className="text-xs">Entrées</p><p className="font-bold text-green-700">{fmtMoney(totalIn)}</p></Card>
        <Card><p className="text-xs">Sorties</p><p className="font-bold text-berry">{fmtMoney(totalOut)}</p></Card>
        <Card><p className="text-xs">Solde de la période</p><p className="font-bold">{fmtMoney(totalIn - totalOut)}</p></Card>
      </div>

      {adding && <AddForm requests={requests} onDone={() => { setAdding(false); void reload(); }} />}
      <ErrorLine text={error || err} />
      {loading && <p className="font-bold">Chargement…</p>}
      {!loading && shown.length === 0 && !error && <p>Aucune opération pour cette période.</p>}

      {shown.map((e) => (
        <Card key={e.$id} className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-bold">{e.reason}</p>
            <p className="text-xs text-ink/70">
              {fmtDateTime(e.date)} · {METHODS[e.payment_method ?? 'especes'] ?? 'Espèces'}
              {e.client_name && ` · ${e.client_name}`}
            </p>
            {e.note && <p className="mt-1 text-sm">{e.note}</p>}
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <p className={`font-bold ${e.type === 'entree' ? 'text-green-700' : 'text-berry'}`}>
              {e.type === 'entree' ? '+' : '−'} {fmtMoney(e.amount)}
            </p>
            <button type="button" className={btnDanger} onClick={() => void remove(e)}>Supprimer</button>
          </div>
        </Card>
      ))}
    </div>
  );
}
