export const WHATSAPP_NUMBER = '2290161326240';

export const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;

export const TABLES = {
  requests: 'requests',
  dailyNotes: 'daily_notes',
  appointments: 'appointments',
  suggestions: 'suggestions',
  galleryItems: 'gallery_items',
  journalDays: 'journal_days',
  journalNotes: 'journal_notes',
  cashEntries: 'cash_entries',
} as const;

// Offre gratuite Appwrite : un seul bucket pour les fichiers clients et la galerie.
export const BUCKET_FILES = 'nika-files';

export type RequestStatus = 'nouvelle' | 'en_cours' | 'terminee';
