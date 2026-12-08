import { useEffect, useState } from 'react';
import { account, storage } from '@/lib/appwrite';
import { BUCKET_FILES } from '@/lib/constants';
import { errMsg } from '@/features/admin/format';

const ENDPOINT = import.meta.env.VITE_APPWRITE_ENDPOINT;
const PROJECT = import.meta.env.VITE_APPWRITE_PROJECT_ID;

// Les fichiers des clients sont privés : on les télécharge avec un jeton (JWT) de l'admin.
let jwt: { token: string; at: number } | null = null;
async function token(): Promise<string> {
  if (jwt && Date.now() - jwt.at < 10 * 60_000) return jwt.token;
  const r = await account.createJWT();
  jwt = { token: r.jwt, at: Date.now() };
  return r.jwt;
}

async function fetchBlobUrl(fileId: string): Promise<string> {
  const res = await fetch(`${ENDPOINT}/storage/buckets/${BUCKET_FILES}/files/${fileId}/view`, {
    headers: { 'X-Appwrite-Project': PROJECT, 'X-Appwrite-JWT': await token() },
  });
  if (!res.ok) throw new Error(`Fichier inaccessible (${res.status})`);
  return URL.createObjectURL(await res.blob());
}

interface Meta {
  name: string;
  mimeType: string;
  sizeOriginal: number;
}

export default function ProtectedFile({ fileId }: { fileId: string }) {
  const [meta, setMeta] = useState<Meta | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [err, setErr] = useState('');

  const load = async () => {
    try {
      setUrl(await fetchBlobUrl(fileId));
    } catch (e) {
      setErr(errMsg(e));
    }
  };

  useEffect(() => {
    let alive = true;
    storage
      .getFile({ bucketId: BUCKET_FILES, fileId })
      .then((m) => {
        if (!alive) return;
        const info = { name: m.name, mimeType: m.mimeType, sizeOriginal: m.sizeOriginal };
        setMeta(info);
        if (info.mimeType.startsWith('image/')) void load(); // les images se chargent seules
      })
      .catch((e) => alive && setErr(errMsg(e)));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileId]);

  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url);
  }, [url]);

  if (err) return <p className="text-xs font-bold text-berry">{err}</p>;
  if (!meta) return <div className="h-24 w-24 animate-pulse rounded-xl bg-brand-soft" />;

  if (meta.mimeType.startsWith('image/')) {
    return url ? (
      <a href={url} target="_blank" rel="noreferrer">
        <img src={url} alt={meta.name} className="h-24 w-24 rounded-xl object-cover" />
      </a>
    ) : (
      <div className="h-24 w-24 animate-pulse rounded-xl bg-brand-soft" />
    );
  }
  if (url && meta.mimeType.startsWith('video/')) {
    return <video src={url} controls playsInline className="h-40 max-w-full rounded-xl bg-black" />;
  }
  if (url) {
    return (
      <a href={url} download={meta.name} className="rounded-xl bg-brand-soft px-3 py-2 text-sm font-bold">
        Télécharger {meta.name}
      </a>
    );
  }
  return (
    <button type="button" onClick={() => void load()} className="rounded-xl bg-brand-soft px-3 py-2 text-sm font-bold">
      Charger {meta.name} ({Math.round(meta.sizeOriginal / 1024 / 1024 * 10) / 10} Mo)
    </button>
  );
}
