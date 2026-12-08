import { useEffect, useState } from 'react';

const MAX_BYTES = 50_000_000; // limite du bucket (offre gratuite)
const ALLOWED = ['jpg', 'jpeg', 'png', 'webp', 'heic', 'mp4', 'mov', 'webm', 'pdf', 'doc', 'docx'];

interface Props {
  label: string;
  hint?: string;
  accept: string;
  files: File[];
  onChange: (files: File[]) => void;
  max?: number;
  required?: boolean;
}

function Thumb({ file, onRemove }: { file: File; onRemove: () => void }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!file.type.startsWith('image/')) return;
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  return (
    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-brand-soft text-center text-[11px] font-bold text-brand-deep">
      {url ? (
        <img src={url} alt={file.name} className="h-full w-full object-cover" />
      ) : (
        <span className="flex h-full items-center justify-center break-all p-1">{file.name.slice(-14)}</span>
      )}
      <button
        type="button"
        aria-label={`Retirer ${file.name}`}
        onClick={onRemove}
        className="absolute right-0.5 top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-white"
      >
        ×
      </button>
    </div>
  );
}

export default function FileDrop({ label, hint, accept, files, onChange, max = 10, required }: Props) {
  const [msg, setMsg] = useState('');

  const add = (list: FileList | null) => {
    if (!list) return;
    const next = [...files];
    let m = '';
    for (const f of Array.from(list)) {
      const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
      if (!ALLOWED.includes(ext)) m = `Format non accepté : « ${f.name} ».`;
      else if (f.size > MAX_BYTES) m = `« ${f.name} » dépasse 50 Mo.`;
      else if (next.length >= max) m = `Maximum ${max} fichiers.`;
      else next.push(f);
    }
    setMsg(m);
    onChange(next);
  };

  return (
    <div>
      <p className="mb-1 text-sm font-bold">
        {label}
        {required && <span className="text-berry"> *</span>}
      </p>
      {hint && <p className="mb-2 text-sm text-ink/70">{hint}</p>}
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex h-20 w-28 cursor-pointer items-center justify-center rounded-2xl border-2 border-dashed border-brand-deep px-2 text-center text-sm font-bold text-brand-deep">
          <input
            type="file"
            accept={accept}
            multiple
            className="sr-only"
            onChange={(e) => {
              add(e.target.files);
              e.target.value = '';
            }}
          />
          + Ajouter
        </label>
        {files.map((f, i) => (
          <Thumb key={`${f.name}-${i}`} file={f} onRemove={() => onChange(files.filter((_, j) => j !== i))} />
        ))}
      </div>
      {msg && <p className="mt-1 text-sm font-bold text-berry">{msg}</p>}
    </div>
  );
}
