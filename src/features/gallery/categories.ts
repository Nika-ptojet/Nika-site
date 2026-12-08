import type { GalleryCategory } from '@/types';

export const GALLERY_CATEGORIES: { id: GalleryCategory; label: string; bg: string }[] = [
  { id: 'decoration', label: 'Décoration', bg: 'bg-brand' },
  { id: 'evenement', label: 'Événement', bg: 'bg-sun' },
  { id: 'fleurs', label: 'Fleurs & bouquets', bg: 'bg-coral' },
  { id: 'petites_prestations', label: 'Mascotte, cadeaux & coffrets', bg: 'bg-brand-soft' },
];
