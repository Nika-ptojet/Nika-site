import { useState } from 'react';
import { GALLERY_CATEGORIES } from '@/features/gallery/categories';
import { fileUrl } from '@/features/gallery/galleryService';
import { useGalleryItems } from '@/features/gallery/useGalleryItems';
import { toggleModel, type SelectedModel } from '@/features/request/selectedModels';
import type { Category, GalleryCategory } from '@/types';

// Catégorie de la galerie ouverte par défaut selon la prestation demandée.
const DEFAULT_CAT: Record<Category, GalleryCategory> = {
  decoration: 'decoration',
  evenement: 'evenement',
  petites_prestations: 'petites_prestations',
};

/** Le client touche un modèle : il est ajouté (ou retiré) de sa demande. */
export default function ModelPicker({ category, selected }: { category: Category | null; selected: SelectedModel[] }) {
  const [cat, setCat] = useState<GalleryCategory>(category ? DEFAULT_CAT[category] : 'decoration');
  const { items, error } = useGalleryItems(cat);

  return (
    <div>
      <p className="mb-1 text-sm font-bold">Choisir dans nos modèles</p>
      <div className="mb-2 flex flex-wrap gap-1.5">
        {GALLERY_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCat(c.id)}
            className={`rounded-full px-3 py-1 text-xs font-bold ${cat === c.id ? 'bg-brand-deep text-white' : 'bg-brand-soft text-ink'}`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {items === null && <p className="text-sm font-bold text-brand-deep">Chargement des modèles…</p>}
      {items && items.length === 0 && (
        <p className="text-sm">{error ? 'Modèles indisponibles pour le moment.' : 'Aucun modèle dans cette catégorie pour l’instant.'}</p>
      )}

      <div className="grid grid-cols-3 gap-2 md:grid-cols-4">
        {items?.map((it) => {
          const on = selected.some((m) => m.id === it.$id);
          return (
            <button
              key={it.$id}
              type="button"
              aria-pressed={on}
              onClick={() => toggleModel({ id: it.$id, title: it.title })}
              className={`relative aspect-square overflow-hidden rounded-2xl border-4 text-left ${on ? 'border-brand-deep' : 'border-transparent'}`}
            >
              {it.media_type === 'video' ? (
                <video src={fileUrl(it.file_id)} muted playsInline preload="metadata" className="h-full w-full object-cover" />
              ) : (
                <img src={fileUrl(it.file_id)} alt={it.title} loading="lazy" className="h-full w-full object-cover" />
              )}
              <span className="absolute inset-x-0 bottom-0 truncate bg-white/85 px-1.5 py-0.5 text-[11px] font-bold">{it.title}</span>
              {on && (
                <span className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-brand-deep text-sm font-bold text-white">
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
