import AppShell from '@/components/layout/AppShell';
import AssistantBubble from '@/assistant/AssistantBubble';

export default function Home() {
  return (
    // Déposer une photo de vos réalisations dans public/images/home-bg.jpg pour l'afficher en fond.
    <AppShell backdrop="/images/home-bg.jpg">
      <div className="flex flex-col items-center gap-4 text-center">
        <h1 className="font-display text-3xl leading-tight text-ink md:text-5xl">Bienvenue chez NIKA DECO</h1>
        <AssistantBubble screen="home" />
      </div>
    </AppShell>
  );
}
