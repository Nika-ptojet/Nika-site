import { useState, type ReactNode } from 'react';
import AppShell from '@/components/layout/AppShell';
import AssistantBubble from '@/assistant/AssistantBubble';
import SwipeCarousel from '@/components/swipe/SwipeCarousel';
import type { ScreenId } from '@/assistant/messages';

export function SlideCard({ children }: { children: ReactNode }) {
  return (
    <div className="mx-1 flex h-[calc(100%-0.5rem)] flex-col justify-center overflow-y-auto rounded-3xl border-2 border-brand-soft bg-white p-5 shadow-md md:p-8">
      {children}
    </div>
  );
}

interface Props {
  title: string;
  /** Message de l'assistant : fixe, ou dépendant de l'écran affiché (0, 1, 2…). */
  screen: ScreenId | ((index: number) => ScreenId);
  slides: ReactNode[];
}

// Page d'information : un écran par élément, que l'on fait glisser vers la gauche.
export default function InfoSlides({ title, screen, slides }: Props) {
  const [index, setIndex] = useState(0);
  const current = typeof screen === 'function' ? screen(index) : screen;

  return (
    <AppShell>
      <div className="flex w-full max-w-3xl flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h1 className="font-display text-2xl md:text-3xl">{title}</h1>
          {slides.length > 1 && (
            <span className="font-bold text-brand-deep">
              {index + 1} / {slides.length}
            </span>
          )}
        </div>
        <SwipeCarousel onIndexChange={setIndex} className="h-[38dvh] md:h-[44dvh]">
          {slides}
        </SwipeCarousel>
        <AssistantBubble screen={current} compact />
      </div>
    </AppShell>
  );
}
