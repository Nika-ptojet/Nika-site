import type { AssistantMessage } from '@/assistant/messages';
import type { StepId } from '@/features/request/types';

// Messages prédéfinis de l'assistant pour chaque étape du formulaire.
export const STEP_MESSAGES: Record<StepId, AssistantMessage> = {
  category: { title: 'Votre demande', text: 'Commençons : quelle prestation vous intéresse ?' },
  space: {
    title: 'Votre espace',
    text: 'Envoyez plusieurs photos, ou une vidéo, qui montrent clairement l’espace à décorer. Cela nous évite beaucoup de questions.',
  },
  idea: {
    title: 'Votre idée',
    text: 'Décrivez ce que vous imaginez. Touchez un de nos modèles pour l’ajouter à votre demande, ou ajoutez vos propres images d’inspiration.',
  },
  where_when: {
    title: 'Lieu, date et heure',
    text: 'Où et quand souhaitez-vous la prestation ? Ces trois informations sont obligatoires.',
  },
  event_type: {
    title: 'Votre événement',
    text: 'De quel type d’événement s’agit-il ? Si vous avez un document qui le présente, vous pouvez le joindre.',
  },
  event_when: { title: 'Date et lieu', text: 'Indiquez la date et le lieu de l’événement.' },
  services: { title: 'Petites prestations', text: 'Cochez ce qui vous intéresse. Vous pouvez en choisir plusieurs.' },
  small_extra: {
    title: 'Un détail à ajouter ?',
    text: 'Date, lieu ou précisions : tout est facultatif ici. Vous pouvez passer à la suite.',
  },
  contact: {
    title: 'Vos coordonnées',
    text: 'Pour finir, votre nom et votre numéro. Nous vous répondrons sur WhatsApp.',
  },
  review: {
    title: 'Tout est bon ?',
    text: 'Relisez votre demande. Quand vous envoyez, elle est enregistrée puis vous continuez la discussion sur WhatsApp.',
  },
};

export const REQUEST_MESSAGES: Record<'sending' | 'done' | 'error', AssistantMessage> = {
  sending: { title: 'Envoi en cours', text: 'Je transmets votre demande et vos fichiers. Gardez cette page ouverte.' },
  done: {
    title: 'Merci !',
    text: 'Votre demande est enregistrée. Appuyez sur le bouton vert pour continuer la discussion avec nous sur WhatsApp.',
  },
  error: {
    title: 'Oups',
    text: 'L’envoi a échoué. Vérifiez votre connexion et réessayez, ou envoyez votre demande directement sur WhatsApp.',
  },
};
