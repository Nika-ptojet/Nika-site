import { MESSAGES, type AssistantMessage, type ScreenId } from '@/assistant/messages';

/** Renvoie le message prédéfini de l'écran demandé. */
export function useAssistant(screen: ScreenId): AssistantMessage {
  return MESSAGES[screen];
}
