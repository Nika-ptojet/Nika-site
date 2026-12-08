import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import AppShell from '@/components/layout/AppShell';
import AssistantBubble from '@/assistant/AssistantBubble';
import SwipeCarousel from '@/components/swipe/SwipeCarousel';
import { GALLERY_CATEGORIES } from '@/features/gallery/categories';
import { fileUrl } from '@/features/gallery/galleryService';
import { useGalleryItems } from '@/features/gallery/useGalleryItems';
import { toggleModel, useSelectedModels } from '@/features/request/selectedModels';

interface Slide {
  id: string;
  title: string;
  description?: string;
  type: 'image' | 'video';
  url?: string; // absent = emplacement de démonstration
}

// Affichés uniquement en développement tant que la galerie est vide.
const DEMO: Slide[] = [1, 2, 3].map((n) => ({ id: `demo-${n}`, title: `Réalisation exemple ${n}`, type: 'image' }));

export default function GalleryViewer() {
  const { category } = useParams();
  const cat = GALLERY_CATEGORIES.find((c) => c.id === category);
  if (!cat) return <Navigate to="/modeles" replace />;
  return <Viewer key={cat.id} cat={cat} />;
}

function Viewer({ cat }: { cat: (typeof GALLERY_CATEGORIES)[number] }) {
  const { items, error } = useGalleryItems(cat.id);
  const selected = useSelectedModels();
  const [index, setIndex] = useState(0);

  const real: Slide[] = (items ?? []).map((it) => ({
    id: it.$id,
    title: it.title,
    description: it.description,
    type: it.media_type,
    url: fileUrl(it.file_id),
  }));
  const slides = real.length > 0 ? real : items && import.meta.env.DEV ? DEMO : [];
  const current = slides[index];
  const isSelected = !!current && selected.some((m) => m.id === current.id);
  const loading = items === null;

  return (
    <AppShell>
      <div className="flex w-full max-w-4xl flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <Link to="/modeles" className="rounded-full border-2 border-brand-deep bg-white px-4 py-2 font-bold text-brand-deep">
            ← Catégories
          </Link>
          <div className="font-display text-lg md:text-2xl">
            {cat.label}
            {slides.length > 0 && ` · ${index + 1} / ${slides.length}`}
          </div>
        </div>

        {loading && <p className="py-10 text-center font-bold text-brand-deep">Chargement…</p>}
        {!loading && slides.length === 0 && (
          <p className="py-10 text-center">
            {error ? 'Impossible de charger les réalisations pour le moment.' : 'Aucune réalisation dans cette catégorie pour l’instant.'}
          </p>
        )}

        {slides.length > 0 && (
          <>
            <SwipeCarousel onIndexChange={setIndex} className="h-[32dvh] md:h-[42dvh]">
              {slides.map((s) => (
                <div key={s.id} className="flex h-full w-full items-center justify-center px-1">
                  {!s.url ? (
                    <div className="flex h-full w-full items-center justify-center rounded-3xl bg-gradient-to-br from-brand-soft to-yellow-100 font-bold text-brand-deep">
                      {s.title}
                    </div>
                  ) : s.type === 'video' ? (
                    <video src={s.url} controls playsInline preload="metadata" className="h-full max-w-full rounded-3xl bg-black" />
                  ) : (
                    <img src={s.url} alt={s.title} loading="lazy" className="h-full max-w-full rounded-3xl object-contain" />
                  )}
                </div>
              ))}
            </SwipeCarousel>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold">{current?.title}</p>
              <div className="flex gap-2">
                {selected.length > 0 && (
                  <Link to="/demande" className="rounded-full bg-ink px-4 py-2.5 text-sm font-bold text-white">
                    Faire ma demande ({selected.length})
                  </Link>
                )}
                {current && !current.id.startsWith('demo-') && (
                  <button
                    type="button"
                    onClick={() => toggleModel({ id: current.id, title: current.title })}
                    className={`rounded-full px-5 py-2.5 text-sm font-bold ${
                      isSelected ? 'bg-leaf text-ink' : 'bg-brand-deep text-white'
                    }`}
                  >
                    {isSelected ? 'Ajouté à ma demande ✓' : 'Ajouter à ma demande'}
                  </button>
                )}
              </div>
            </div>
          </>
        )}

        <AssistantBubble screen={!loading && slides.length === 0 ? 'gallery.empty' : 'gallery.viewer'} />
      </div>
    </AppShell>
  );
}
