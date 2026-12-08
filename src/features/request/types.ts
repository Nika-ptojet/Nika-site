import type { Category, SmallService } from '@/types';

export type StepId =
  | 'category'
  | 'space'
  | 'idea'
  | 'where_when'
  | 'event_type'
  | 'event_when'
  | 'services'
  | 'small_extra'
  | 'contact'
  | 'review';

export interface FormState {
  category: Category | null;
  spaceFiles: File[]; // photos / vidéo de l'espace à décorer
  refFiles: File[]; // images d'inspiration
  docFiles: File[]; // document de l'événement
  description: string;
  eventType: string;
  location: string;
  date: string; // AAAA-MM-JJ
  time: string; // HH:MM
  smallServices: SmallService[];
  note: string;
  clientName: string;
  clientPhone: string;
}

export const EMPTY_FORM: FormState = {
  category: null,
  spaceFiles: [],
  refFiles: [],
  docFiles: [],
  description: '',
  eventType: '',
  location: '',
  date: '',
  time: '',
  smallServices: [],
  note: '',
  clientName: '',
  clientPhone: '',
};

export type UpdateForm = <K extends keyof FormState>(key: K, value: FormState[K]) => void;
