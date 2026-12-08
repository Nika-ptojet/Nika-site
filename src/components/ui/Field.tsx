import type { ReactNode } from 'react';

export const inputClass =
  'w-full rounded-2xl border-2 border-brand-soft bg-white px-4 py-3 outline-none focus:border-brand-deep';

export default function Field({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-bold">
        {label}
        {required && <span className="text-berry"> *</span>}
      </span>
      {children}
    </label>
  );
}
