import { useEffect, useState } from 'react';
import { Query, createRow, deleteRow, updateRow } from '@/features/admin/dataService';
import { useRows } from '@/features/admin/useRows';
import { errMsg, fmtDate, fmtDateTime, whatsappDigits } from '@/features/admin/format';
import ProtectedFile from '@/features/admin/ProtectedFile';
import { Card, ErrorLine, STATUS_LABEL, StatusBadge, btnDanger, btnGhost, btnPrimary, field } from '@/features/admin/ui';
import { CATEGORY_LABEL, SERVICE_LABEL } from '@/features/request/labels';
import { TABLES } from '@/lib/constants';
import type { Category, RequestStatus, ServiceRequest } from '@/types';

const QUERIES = [Query.orderDesc('$createdAt'), Query.limit(100)];
type Filter = 'toutes' | RequestStatus;
const FILTERS: Filter[] = ['toutes', 'nouvelle', 'en_cours', 'terminee'];

function RequestCard({ r, onChange }: { r: ServiceRequest; onChange: () => void }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState(r.admin_note ?? '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setErr('');
    try {
      await fn();
      onChange();
    } catch (e) {
      setErr(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  const title = r.small_services?.length ? r.small_services.map((s) => SERVICE_LABEL[s]).join(', ') : CATEGORY_LABEL[r.category];

  return (
    <Card>
      <button type="button" onClick={() => setOpen(!open)} className="flex w-full items-start justify-between gap-3 text-left">
        <div>
          <p className="font-bold">{title}</p>
          <p className="text-sm">
            {r.client_name} · {r.client_phone}
          </p>
          <p className="text-xs text-ink/70">
            Reçue {fmtDateTime(r.$createdAt)} · {r.source === 'whatsapp' ? 'WhatsApp' : 'Site'}
            {r.desired_date && ` · pour le ${fmtDate(r.desired_date)}`}
          </p>
        </div>
        <StatusBadge status={r.status} />
      </button>

      {open && (
        <div className="mt-3 space-y-3 border-t border-brand-soft pt-3 text-sm">
          {r.category !== 'petites_prestations' && <p><b>Prestation :</b> {CATEGORY_LABEL[r.category]}</p>}
          {r.event_type && <p><b>Événement :</b> {r.event_type}</p>}
          {r.location && <p><b>Lieu :</b> {r.location}</p>}
          {r.desired_time && <p><b>Heure :</b> {r.desired_time}</p>}
          {r.description && <p className="whitespace-pre-wrap"><b>Description :</b> {r.description}</p>}
          {!!r.model_refs?.length && <p><b>Modèles choisis :</b> {r.model_refs.length}</p>}
          {!!r.file_ids?.length && (
            <div className="flex flex-wrap gap-2">
              {r.file_ids.map((id) => (
                <ProtectedFile key={id} fileId={id} />
              ))}
            </div>
          )}

          <div>
            <p className="mb-1 font-bold">Note interne</p>
            <textarea rows={2} className={field} value={note} onChange={(e) => setNote(e.target.value)} />
            <button
              type="button"
              disabled={busy || note === (r.admin_note ?? '')}
              onClick={() => void run(() => updateRow(TABLES.requests, r.$id, { admin_note: note }))}
              className={`${btnGhost} mt-1`}
            >
              Enregistrer la note
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <a href={`https://wa.me/${whatsappDigits(r.client_phone)}`} target="_blank" rel="noreferrer" className={`${btnPrimary} bg-leaf text-ink`}>
              Écrire sur WhatsApp
            </a>
            {(['nouvelle', 'en_cours', 'terminee'] as RequestStatus[])
              .filter((s) => s !== r.status)
              .map((s) => (
                <button key={s} type="button" disabled={busy} onClick={() => void run(() => updateRow(TABLES.requests, r.$id, { status: s }))} className={btnGhost}>
                  Marquer « {STATUS_LABEL[s]} »
                </button>
              ))}
            <button
              type="button"
              disabled={busy}
              onClick={() => window.confirm('Supprimer définitivement cette demande ?') && void run(() => deleteRow(TABLES.requests, r.$id))}
              className={btnDanger}
            >
              Supprimer
            </button>
          </div>
          <ErrorLine text={err} />
        </div>
      )}
    </Card>
  );
}

function AddForm({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState<Category>('decoration');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<RequestStatus>('en_cours');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (name.trim().length < 2 || phone.replace(/\D/g, '').length < 8) return setErr('Nom et numéro valides requis.');
    setBusy(true);
    try {
      await createRow(TABLES.requests, {
        category,
        client_name: name.trim(),
        client_phone: phone.trim(),
        ...(description.trim() && { description: description.trim() }),
        source: 'whatsapp',
        status,
      });
      onDone();
    } catch (e) {
      setErr(errMsg(e));
      setBusy(false);
    }
  };

  return (
    <Card className="space-y-2">
      <p className="font-bold">Demande reçue directement sur WhatsApp</p>
      <input className={field} placeholder="Nom du client" value={name} onChange={(e) => setName(e.target.value)} />
      <input className={field} placeholder="Téléphone" value={phone} onChange={(e) => setPhone(e.target.value)} />
      <div className="grid grid-cols-2 gap-2">
        <select className={field} value={category} onChange={(e) => setCategory(e.target.value as Category)}>
          {(Object.keys(CATEGORY_LABEL) as Category[]).map((c) => (
            <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>
          ))}
        </select>
        <select className={field} value={status} onChange={(e) => setStatus(e.target.value as RequestStatus)}>
          {(['nouvelle', 'en_cours', 'terminee'] as RequestStatus[]).map((s) => (
            <option key={s} value={s}>{STATUS_LABEL[s]}</option>
          ))}
        </select>
      </div>
      <textarea rows={2} className={field} placeholder="Ce que le client demande" value={description} onChange={(e) => setDescription(e.target.value)} />
      <ErrorLine text={err} />
      <button type="button" disabled={busy} onClick={() => void save()} className={btnPrimary}>Enregistrer</button>
    </Card>
  );
}

export default function RequestsPanel({ onNewCount }: { onNewCount: (n: number) => void }) {
  const { rows, loading, error, reload } = useRows<ServiceRequest>(TABLES.requests, QUERIES, 60_000);
  const [filter, setFilter] = useState<Filter>('toutes');
  const [adding, setAdding] = useState(false);

  useEffect(() => onNewCount(rows.filter((r) => r.status === 'nouvelle').length), [rows, onNewCount]);

  const shown = filter === 'toutes' ? rows : rows.filter((r) => r.status === filter);
  const count = (f: Filter) => (f === 'toutes' ? rows.length : rows.filter((r) => r.status === f).length);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <button key={f} type="button" onClick={() => setFilter(f)} className={filter === f ? btnPrimary : btnGhost}>
            {f === 'toutes' ? 'Toutes' : STATUS_LABEL[f]} ({count(f)})
          </button>
        ))}
        <button type="button" onClick={() => setAdding(!adding)} className={`${btnPrimary} ml-auto bg-ink`}>
          + Demande WhatsApp
        </button>
      </div>
      {adding && <AddForm onDone={() => { setAdding(false); void reload(); }} />}
      <ErrorLine text={error} />
      {loading && <p className="font-bold">Chargement…</p>}
      {!loading && shown.length === 0 && !error && <p>Aucune demande dans cette liste.</p>}
      {shown.map((r) => (
        <RequestCard key={r.$id} r={r} onChange={() => void reload()} />
      ))}
    </div>
  );
}
