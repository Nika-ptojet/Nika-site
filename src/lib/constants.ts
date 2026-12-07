export const WHATSAPP_NUMBER = '2290161326240';

export const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;

export const TABLES = {
  requests: 'requests',
  dailyNotes: 'daily_notes',
  appointments: 'appointments',
  suggestions: 'suggestions',
  galleryItems: 'gallery_items',
} as const;

export const BUCKETS = {
  clientUploads: 'client-uploads',
  gallery: 'gallery',
} as const;

export type RequestStatus = 'nouvelle' | 'en_cours' | 'terminee';
