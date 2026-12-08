import { useState } from 'react';
import { Permission, Role } from 'appwrite';
import { ID, storage } from '@/lib/appwrite';
import { Query, createRow, deleteRow, updateRow } from '@/features/admin/dataService';
import { useRows } from '@/features/admin/useRows';
import { errMsg } from '@/features/admin/format';
import { Card, ErrorLine, btnDanger, btnGhost, btnPrimary, field } from '@/features/admin/ui';
import { GALLERY_CATEGORIES } from '@/features/gallery/categories';
import { fileUrl } from '@/features/gallery/galleryService';
import { BUCKET_FILES, TABLES } from '@/lib/constants';
import type { GalleryCategory, GalleryItem } from '@/types';

const QUERIES = [Query.orderAsc('position'), Query.limit(200)];
const MAX_BYTES = 50_000_000;
const IMAGE_EXT = ['jpg', 'jpeg', 'png', 'webp'];
const VIDEO_EXT = ['mp4', 'webm'];

const extOf = (name: string) => name.split('.').pop()?.toLowerCase() ?? '';

function Item({
  it, index, total, onMove, onChange, setErr,
}: {
  it: GalleryItem; index: number; total: number; onMove: (dir: -1 | 1) => void; onChange: () => void; setErr: (s: string) => void;
}) {
  const [title, setTitle] = useState(it.title);

  const run = async (fn: () => Promise<unknown>) => {
    setErr('');
    try {
      await fn();
      onChange();
    } catch (e) {
      setErr(errMsg(e));
    }
  };

  const remove = () =>
    window.confirm(`Supprimer « ${it.title} » de la galerie ?`) &&
    void run(async () => {
      await deleteRow(TABLES.galleryItems, it.$id);
      try {
        await storage.deleteFile({ bucketId: BUCKET_FILES, fileId: it.file_id });
      } catch {
        /* le fichier restera dans le stockage, sans effet sur le site */
      }
    });

  return (
    <Card className={`flex gap-3 ${it.published ? '' : 'opacity-60'}`}>
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-brand-soft">
        {it.media_type === 'video' ? (
          <video src={fileUrl(it.file_id)} preload="metadata" muted className="h-full w-full object-cover" />
        ) : (
          <img src={fileUrl(it.file_id)} alt={it.title} loading="lazy" className="h-full w-full object-cover" />
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <input
          className={field}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={() => title.trim() && title !== it.title && void run(() => updateRow(TABLES.galleryItems, it.$id, { title: title.trim() }))}
        />
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnGhost} disabled={index === 0} onClick={() => onMove(-1)} aria-label="Monter">↑</button>
          <button type="button" className={btnGhost} disabled={index === total - 1} onClick={() => onMove(1)} aria-label="Descendre">↓</button>
          <button type="button" className={btnGhost} onClick={() => void run(() => updateRow(TABLES.galleryItems, it.$id, { published: !it.published }))}>
            {it.published ? 'Masquer' : 'Afficher'}
          </button>
          <button type="button" className={btnDanger} onClick={remove}>Supprimer</button>
        </div>
      </div>
    </Card>
  );
}

export default function GalleryPanel() {
  const { rows, loading, error, reload } = useRows<GalleryItem>(TABLES.galleryItems, QUERIES);
  const [cat, setCat] = useState<GalleryCategory>('decoration');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [fileKey, setFileKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [pct, setPct] = useState(0);
  const [err, setErr] = useState('');

  const list = rows.filter((r) => r.category === cat);

  const pick = (f: File | null) => {
    setErr('');
    if (!f) return setFile(null);
    const ext = extOf(f.name);
    if (![...IMAGE_EXT, ...VIDEO_EXT].includes(ext)) {
      setFile(null);
      return setErr('Format accepté : jpg, png, webp, mp4 ou webm.');
    }
    if (f.size > MAX_BYTES) {
      setFile(null);
      return setErr('Ce fichier dépasse 50 Mo.');
    }
    setFile(f);
    if (!title.trim()) setTitle(f.name.replace(/\.[^.]+$/, ''));
  };

  const upload = async () => {
    if (!file || !title.trim()) return setErr('Choisissez un fichier et donnez-lui un titre.');
    setBusy(true);
    setPct(0);
    setErr('');
    try {
      // lecture publique du fichier : c'est ce qui permet aux visiteurs de le voir
      const up = await storage.createFile({
        bucketId: BUCKET_FILES,
        fileId: ID.unique(),
        file,
        permissions: [Permission.read(Role.any())],
        onProgress: (p) => setPct(Math.round(p.progress)),
      });
      try {
        await createRow(TABLES.galleryItems, {
          title: title.trim(),
          category: cat,
          media_type: VIDEO_EXT.includes(extOf(file.name)) ? 'video' : 'image',
          file_id: up.$id,
          position: Math.max(-1, ...list.map((i) => i.position)) + 1,
          published: true,
          ...(description.trim() && { description: description.trim() }),
        });
      } catch (e) {
        await storage.deleteFile({ bucketId: BUCKET_FILES, fileId: up.$id }).catch(() => undefined);
        throw e;
      }
      setTitle('');
      setDescription('');
      setFile(null);
      setFileKey((k) => k + 1);
      await reload();
    } catch (e) {
      setErr(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  // Réécrit les positions selon le nouvel ordre (0, 1, 2…), seulement pour les lignes qui changent.
  const move = async (index: number, dir: -1 | 1) => {
    const order = [...list];
    const j = index + dir;
    if (j < 0 || j >= order.length) return;
    [order[index], order[j]] = [order[j], order[index]];
    setErr('');
    try {
      await Promise.all(
        order.map((it, pos) => (it.position === pos ? null : updateRow(TABLES.galleryItems, it.$id, { position: pos }))),
      );
      await reload();
    } catch (e) {
      setErr(errMsg(e));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {GALLERY_CATEGORIES.map((c) => (
          <button key={c.id} type="button" onClick={() => setCat(c.id)} className={cat === c.id ? btnPrimary : btnGhost}>
            {c.label} ({rows.filter((r) => r.category === c.id).length})
          </button>
        ))}
      </div>

      <Card className="space-y-2">
        <p className="font-bold">
          Ajouter dans « {GALLERY_CATEGORIES.find((c) => c.id === cat)?.label} »
        </p>
        <input
          key={fileKey}
          type="file"
          accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
          className={field}
          onChange={(e) => pick(e.target.files?.[0] ?? null)}
        />
        <input className={field} placeholder="Titre" value={title} onChange={(e) => setTitle(e.target.value)} />
        <textarea rows={2} className={field} placeholder="Description (facultatif)" value={description} onChange={(e) => setDescription(e.target.value)} />
        <button type="button" disabled={busy} className={btnPrimary} onClick={() => void upload()}>
          {busy ? `Envoi… ${pct} %` : 'Ajouter à la galerie'}
        </button>
      </Card>

      <ErrorLine text={error || err} />
      {loading ? (
        <p className="font-bold">Chargement…</p>
      ) : list.length === 0 ? (
        <p>Aucune réalisation dans cette catégorie.</p>
      ) : (
        list.map((it, i) => (
          <Item key={it.$id} it={it} index={i} total={list.length} onMove={(d) => void move(i, d)} onChange={() => void reload()} setErr={setErr} />
        ))
      )}
    </div>
  );
}
