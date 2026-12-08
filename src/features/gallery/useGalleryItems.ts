import { useEffect, useState } from 'react';
import { fetchGalleryItems } from '@/features/gallery/galleryService';
import type { GalleryCategory, GalleryItem } from '@/types';

interface State {
  items: GalleryItem[] | null; // null = chargement en cours
  error: string | null;
}

export function useGalleryItems(category: GalleryCategory): State {
  const [state, setState] = useState<State>({ items: null, error: null });

  useEffect(() => {
    let alive = true;
    setState({ items: null, error: null });
    fetchGalleryItems(category)
      .then((items) => alive && setState({ items, error: null }))
      .catch((e: Error) => alive && setState({ items: [], error: e.message }));
    return () => {
      alive = false;
    };
  }, [category]);

  return state;
}
