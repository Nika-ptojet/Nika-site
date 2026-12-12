import type { Models } from 'appwrite';

export type Category = 'decoration' | 'evenement' | 'petites_prestations';
export type GalleryCategory = 'decoration' | 'evenement' | 'fleurs' | 'petites_prestations';
export type SmallService =
  | 'mascotte'
  | 'emballage_cadeau'
  | 'bouquet_synthetique'
  | 'bouquet_naturel'
  | 'coffret_argent';
export type RequestStatus = 'nouvelle' | 'en_cours' | 'terminee';
export type NoteStatus = 'en_cours' | 'complet';

export interface ServiceRequest extends Models.Row {
  category: Category;
  small_services?: SmallService[];
  client_name: string;
  client_phone: string;
  event_type?: string;
  description?: string;
  location?: string;
  desired_date?: string;
  desired_time?: string;
  file_ids?: string[];
  model_refs?: string[];
  source: 'site' | 'whatsapp';
  status: RequestStatus;
  admin_note?: string;
}

export interface DailyNote extends Models.Row {
  content: string;
  status: NoteStatus;
}

export interface Appointment extends Models.Row {
  title: string;
  client_name?: string;
  location?: string;
  scheduled_at: string;
  note?: string;
  done: boolean;
  request_id?: string;
  visible_to_agents?: boolean;
}

export interface Suggestion extends Models.Row {
  name?: string;
  contact?: string;
  message: string;
}

export interface GalleryItem extends Models.Row {
  title: string;
  category: GalleryCategory;
  media_type: 'image' | 'video';
  file_id: string;
  description?: string;
  position: number;
  published: boolean;
}

export interface JournalDay extends Models.Row {
  date: string; // AAAA-MM-JJ
  closed: boolean;
}

export interface JournalNote extends Models.Row {
  day_id: string;
  content: string;
}

export interface CashEntry extends Models.Row {
  type: 'entree' | 'sortie';
  amount: number; // en F CFA
  reason: string;
  date: string;
  request_id?: string;
  client_name?: string;
  payment_method?: 'especes' | 'mobile_money' | 'virement' | 'autre';
  note?: string;
}
