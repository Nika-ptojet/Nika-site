import { WHATSAPP_NUMBER } from '@/lib/constants';

/** Lien WhatsApp vers NIKA DECO, avec un message prérempli optionnel. */
export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
