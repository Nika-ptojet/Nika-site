import { BUCKET_FILES, DATABASE_ID, TABLES } from '@/lib/constants';
import type { GalleryCategory, GalleryItem } from '@/types';

const ENDPOINT = import.meta.env.VITE_APPWRITE_ENDPOINT;
const PROJECT = import.meta.env.VITE_APPWRITE_PROJECT_ID;

const q = (query: object) => JSON.stringify(query);

/** Lecture publique des réalisations d'une catégorie (la table autorise read("any")). */
export async function fetchGalleryItems(category: GalleryCategory): Promise<GalleryItem[]> {
  const params = new URLSearchParams();
  params.append('queries[]', q({ method: 'equal', attribute: 'category', values: [category] }));
  params.append('queries[]', q({ method: 'equal', attribute: 'published', values: [true] }));
  params.append('queries[]', q({ method: 'orderAsc', attribute: 'position' }));
  params.append('queries[]', q({ method: 'limit', values: [50] }));

  const res = await fetch(`${ENDPOINT}/tablesdb/${DATABASE_ID}/tables/${TABLES.galleryItems}/rows?${params}`, {
    headers: { 'X-Appwrite-Project': PROJECT },
  });
  if (!res.ok) throw new Error(`Galerie indisponible (${res.status})`);
  const data = (await res.json()) as { rows: GalleryItem[] };
  return data.rows;
}

/** URL d'affichage d'un fichier du bucket (image ou vidéo). */
export function fileUrl(fileId: string): string {
  return `${ENDPOINT}/storage/buckets/${BUCKET_FILES}/files/${fileId}/view?project=${PROJECT}`;
}
