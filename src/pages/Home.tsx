import FixedScreen from '@/components/layout/FixedScreen';

export default function Home() {
  return (
    <FixedScreen>
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <h1 className="font-display text-4xl text-ink">NIKA DECO</h1>
        <p className="text-brand-deep">Phase 1 : le projet démarre. L'accueil arrive en phase 3.</p>
      </div>
    </FixedScreen>
  );
}
