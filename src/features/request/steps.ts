import type { Category } from '@/types';
import type { FormState, StepId } from '@/features/request/types';

/** Étapes du parcours selon la prestation. Le choix de la prestation n'apparaît que si elle n'est pas déjà connue. */
export function stepsFor(category: Category | null, askCategory: boolean): StepId[] {
  const body: StepId[] =
    category === 'decoration'
      ? ['space', 'idea', 'where_when']
      : category === 'evenement'
        ? ['event_type', 'event_when', 'idea']
        : category === 'petites_prestations'
          ? ['services', 'small_extra']
          : [];
  return [...(askCategory ? (['category'] as StepId[]) : []), ...body, 'contact', 'review'];
}

/** Renvoie le message à afficher si l'étape n'est pas complète, sinon null. */
export function validate(step: StepId, s: FormState, modelCount: number): string | null {
  switch (step) {
    case 'category':
      return s.category ? null : 'Choisissez une prestation.';
    case 'space':
      return s.spaceFiles.length > 0 ? null : 'Ajoutez au moins une photo ou une vidéo de votre espace.';
    case 'idea':
      if (s.category !== 'decoration') return null;
      return s.description.trim() || modelCount > 0 || s.refFiles.length > 0
        ? null
        : 'Décrivez votre idée, choisissez un de nos modèles ou ajoutez une image d’inspiration.';
    case 'where_when':
      if (!s.location.trim()) return 'Indiquez le lieu de la prestation.';
      if (!s.date) return 'Indiquez la date souhaitée.';
      if (!s.time) return 'Indiquez l’heure souhaitée.';
      return null;
    case 'event_type':
      return s.eventType.trim() ? null : 'Dites-nous de quel type d’événement il s’agit.';
    case 'event_when':
      if (!s.date) return 'Indiquez la date de l’événement.';
      if (!s.location.trim()) return 'Indiquez le lieu de l’événement.';
      return null;
    case 'services':
      return s.smallServices.length > 0 ? null : 'Cochez au moins une prestation.';
    case 'contact':
      if (s.clientName.trim().length < 2) return 'Indiquez votre nom.';
      if (s.clientPhone.replace(/\D/g, '').length < 8) return 'Indiquez un numéro de téléphone valide.';
      return null;
    default:
      return null;
  }
}
