import type { Category, SmallService } from '@/types';

export const CATEGORY_LABEL: Record<Category, string> = {
  decoration: 'Décoration',
  evenement: 'Organisation d’événement',
  petites_prestations: 'Petites prestations',
};

export const SERVICES: { id: SmallService; label: string }[] = [
  { id: 'mascotte', label: 'Prestation de la mascotte' },
  { id: 'emballage_cadeau', label: 'Emballage de cadeaux' },
  { id: 'bouquet_synthetique', label: 'Bouquet de fleurs synthétiques' },
  { id: 'bouquet_naturel', label: 'Bouquet de fleurs naturelles' },
  { id: 'coffret_argent', label: 'Coffret d’argent' },
];

export const SERVICE_LABEL = Object.fromEntries(SERVICES.map((s) => [s.id, s.label])) as Record<SmallService, string>;
