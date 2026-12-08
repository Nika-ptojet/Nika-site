import { Children, useRef, type ReactNode } from 'react';

interface Props {
  index: number;
  onSwipeNext: () => void; // appelé par un glissement vers la gauche (le parent valide l'étape)
  onSwipePrev: () => void;
  children: ReactNode;
  className?: string;
}

// Écrans en ligne, affichés un par un. Le parent décide si l'on peut avancer (champs obligatoires).
export default function SwipeStepper({ index, onSwipeNext, onSwipePrev, children, className = '' }: Props) {
  const slides = Children.toArray(children);
  const start = useRef<{ x: number; y: number } | null>(null);

  return (
    <div
      className={`overflow-hidden ${className}`}
      onTouchStart={(e) => {
        const t = e.touches[0];
        start.current = { x: t.clientX, y: t.clientY };
      }}
      onTouchEnd={(e) => {
        if (!start.current) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - start.current.x;
        const dy = t.clientY - start.current.y;
        start.current = null;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          if (dx < 0) onSwipeNext();
          else onSwipePrev();
        }
      }}
    >
      <div className="flex h-full transition-transform duration-300 ease-out" style={{ transform: `translateX(-${index * 100}%)` }}>
        {slides.map((s, i) => (
          <div
            key={i}
            aria-hidden={i !== index}
            className="h-full w-full shrink-0 overflow-y-auto px-1"
            style={{ visibility: i === index ? 'visible' : 'hidden', transition: `visibility 0s linear ${i === index ? '0s' : '0.3s'}` }}
          >
            {s}
          </div>
        ))}
      </div>
    </div>
  );
}
