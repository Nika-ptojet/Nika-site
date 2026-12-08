import { useState } from 'react';
import { ID, tablesDB } from '@/lib/appwrite';
import { DATABASE_ID, TABLES } from '@/lib/constants';

const input = 'w-full rounded-2xl border-2 border-brand-soft bg-white px-4 py-2.5 outline-none focus:border-brand-deep';

export default function SuggestionForm({ onSent }: { onSent: (sent: boolean) => void }) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [trap, setTrap] = useState(''); // champ piège invisible : seuls les robots le remplissent
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');

  const submit = async () => {
    if (message.trim().length < 5) return setErr('Écrivez votre suggestion (5 caractères minimum).');
    setBusy(true);
    setErr('');
    try {
      if (!trap) {
        await tablesDB.createRow({
          databaseId: DATABASE_ID,
          tableId: TABLES.suggestions,
          rowId: ID.unique(),
          data: {
            message: message.trim().slice(0, 3000),
            ...(name.trim() && { name: name.trim().slice(0, 120) }),
            ...(contact.trim() && { contact: contact.trim().slice(0, 60) }),
          },
        });
      }
      setSent(true);
      onSent(true);
    } catch {
      setErr('Envoi impossible pour le moment. Réessayez, ou écrivez-nous sur WhatsApp.');
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <div className="text-center">
        <p className="mb-3 font-display text-2xl">Merci !</p>
        <button
          type="button"
          className="rounded-full border-2 border-brand-deep px-5 py-2.5 font-bold text-brand-deep"
          onClick={() => {
            setSent(false);
            setMessage('');
            onSent(false);
          }}
        >
          Envoyer une autre suggestion
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <h2 className="font-display text-xl md:text-2xl">Une suggestion ?</h2>
      <textarea rows={3} className={input} placeholder="Votre suggestion *" value={message} onChange={(e) => setMessage(e.target.value)} />
      <div className="grid grid-cols-2 gap-2">
        <input className={input} placeholder="Nom (facultatif)" value={name} onChange={(e) => setName(e.target.value)} />
        <input className={input} placeholder="Contact (facultatif)" value={contact} onChange={(e) => setContact(e.target.value)} />
      </div>
      <input
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
        value={trap}
        onChange={(e) => setTrap(e.target.value)}
      />
      {err && <p className="text-sm font-bold text-berry">{err}</p>}
      <button type="button" disabled={busy} onClick={() => void submit()} className="rounded-full bg-brand-deep px-6 py-2.5 font-bold text-white disabled:opacity-60">
        {busy ? 'Envoi…' : 'Envoyer'}
      </button>
    </div>
  );
}
