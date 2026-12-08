// Tous les messages de l'assistant sont écrits ici, à l'avance (pas d'IA).
// Pour modifier un texte : changer la valeur ci-dessous, sans toucher aux composants.

export type ScreenId =
  | 'home'
  | 'gallery.categories'
  | 'gallery.viewer'
  | 'gallery.empty'
  | 'request.intro'
  | 'request.blocked'
  | 'request.done'
  | 'info.coming'
  | 'info.faq'
  | 'info.history'
  | 'info.partners'
  | 'info.partners.empty'
  | 'info.contact'
  | 'info.suggestion'
  | 'info.suggestion.sent';

export interface AssistantChoice {
  label: string;
  to: string;
}
export interface AssistantItem {
  label: string;
  desc: string;
}
export interface AssistantMessage {
  title?: string;
  text: string;
  items?: AssistantItem[];
  choices?: AssistantChoice[];
}

export const MESSAGES: Record<ScreenId, AssistantMessage> = {
  home: {
    title: 'Bonjour, je suis Nika !',
    text: 'Que souhaitez-vous aujourd’hui ? Choisissez une prestation :',
    items: [
      { label: 'Décoration', desc: 'on embellit votre espace pour l’occasion.' },
      { label: 'Événement', desc: 'on organise votre fête de A à Z.' },
      { label: 'Petites prestations', desc: 'mascotte, emballage cadeau, bouquets, coffret d’argent.' },
    ],
    choices: [
      { label: 'Décoration', to: '/demande?categorie=decoration' },
      { label: 'Événement', to: '/demande?categorie=evenement' },
      { label: 'Petites prestations', to: '/demande?categorie=petites_prestations' },
    ],
  },
  'gallery.categories': {
    title: 'Nos modèles',
    text: 'Choisissez une catégorie pour découvrir nos réalisations.',
  },
  'gallery.empty': {
    text: 'Nous préparons de nouvelles photos pour cette catégorie. Revenez bientôt, ou choisissez-en une autre.',
  },
  'gallery.viewer': {
    text: 'Glissez vers la gauche pour voir la suite. Un modèle vous plaît ? Ajoutez-le à votre demande.',
  },
  'request.intro': {
    title: 'Votre demande',
    text: 'Je vous guide pas à pas. Répondez à chaque question puis glissez vers la gauche.',
  },
  'request.blocked': {
    text: 'Il manque une information obligatoire. Revenons-y avant de continuer.',
  },
  'request.done': {
    title: 'Merci !',
    text: 'Votre demande est prête. Elle va être envoyée par WhatsApp pour que nous poursuivions l’échange.',
  },
  'info.faq': {
    title: 'Questions fréquentes',
    text: 'Une question ? Glissez vers la gauche pour parcourir les réponses.',
  },
  'info.history': {
    title: 'Notre histoire',
    text: 'Découvrez NIKA DECO. Glissez vers la gauche pour lire la suite.',
  },
  'info.partners': {
    text: 'Voici ceux qui travaillent avec nous. Glissez vers la gauche pour les découvrir.',
  },
  'info.partners.empty': {
    text: 'Nous préparons cette page. Revenez bientôt !',
  },
  'info.contact': {
    title: 'Nous joindre',
    text: 'Écrivez-nous sur WhatsApp ou appelez-nous. Glissez vers la gauche pour laisser une suggestion.',
  },
  'info.suggestion': {
    text: 'Une idée pour améliorer notre service ? Écrivez-la ici. Seul le message est obligatoire.',
  },
  'info.suggestion.sent': {
    title: 'Merci !',
    text: 'Votre suggestion nous a bien été transmise. Elle nous aide à nous améliorer.',
  },
  'info.coming': {
    text: 'Cette page arrive très bientôt. En attendant, vous pouvez nous écrire sur WhatsApp.',
  },
};
