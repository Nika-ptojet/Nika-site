import type { ReactNode } from 'react';
import type { RequestStatus } from '@/types';

export const btn = 'rounded-full px-4 py-2 text-sm font-bold disabled:opacity-50';
export const btnPrimary = `${btn} bg-brand-deep text-white`;
export const btnGhost = `${btn} border-2 border-brand-deep bg-white text-brand-deep`;
export const btnDanger = `${btn} border-2 border-berry bg-white text-berry`;
export const field = 'w-full rounded-xl border-2 border-brand-soft bg-white px-3 py-2 outline-none focus:border-brand-deep';

export const STATUS_LABEL: Record<RequestStatus, string> = {
  nouvelle: 'Nouvelle',
  en_cours: 'En cours',
  terminee: 'Terminée',
};
const STATUS_BG: Record<RequestStatus, string> = {
  nouvelle: 'bg-sun',
  en_cours: 'bg-brand-soft',
  terminee: 'bg-green-200',
};

export function StatusBadge({ status }: { status: RequestStatus }) {
  return <span className={`rounded-full px-3 py-1 text-xs font-bold text-ink ${STATUS_BG[status]}`}>{STATUS_LABEL[status]}</span>;
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border-2 border-brand-soft bg-white p-4 shadow-sm ${className}`}>{children}</div>;
}

export function ErrorLine({ text }: { text: string }) {
  return text ? <p className="rounded-xl bg-red-50 p-3 text-sm font-bold text-berry">{text}</p> : null;
}
