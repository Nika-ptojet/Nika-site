import type { ReactNode } from 'react';

// Écran fixe : jamais de défilement vertical, quel que soit l'appareil.
export default function FixedScreen({ children }: { children: ReactNode }) {
  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-gradient-to-br from-brand-mist via-white to-yellow-50">
      {children}
    </main>
  );
}
