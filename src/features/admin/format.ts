export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });

export const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

/** « 2026-12-09 » → « mercredi 9 décembre 2026 » */
export const fmtDayLong = (day: string) =>
  new Date(`${day}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

/** 150000 → « 150 000 F » */
export const fmtMoney = (n: number) => `${n.toLocaleString('fr-FR')} F`;

export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('fr-FR', { dateStyle: 'medium' });

/** Numéro utilisable dans wa.me : ajoute l'indicatif du Bénin (229) si le client ne l'a pas saisi. */
export function whatsappDigits(phone: string): string {
  let d = phone.replace(/\D/g, '');
  if (phone.trim().startsWith('+')) return d;
  if (d.startsWith('00')) return d.slice(2);
  if (d.startsWith('229')) return d;
  return `229${d}`;
}

export const errMsg = (e: unknown) => (e instanceof Error ? e.message : 'Erreur inconnue');
