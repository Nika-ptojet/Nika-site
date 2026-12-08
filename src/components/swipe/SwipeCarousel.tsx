import { Children, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  onIndexChange?: (index: number) => void;
  className?: string;
}

// Un écran par élément, on glisse vers la gauche (doigt, molette horizontale, flèches ou clavier).
export default function SwipeCarousel({ children, onIndexChange, className = '' }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const slides = Children.toArray(children);
  const last = slides.length - 1;

  const go = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const n = Math.max(0, Math.min(last, i));
    el.scrollTo({ left: n * el.clientWidth, behavior: 'smooth' });
  };

  const onScroll = () => {
    const el = ref.current;
    if (!el || el.clientWidth === 0) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== index) {
      setIndex(i);
      onIndexChange?.(i);
    }
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') go(index + 1);
    if (e.key === 'ArrowLeft') go(index - 1);
  };

  const arrow =
    'absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-2xl text-brand-deep shadow-md';

  return (
    <div className={`relative ${className}`}>
      <div
        ref={ref}
        onScroll={onScroll}
        onKeyDown={onKey}
        tabIndex={0}
        className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto outline-none"
      >
        {slides.map((s, i) => (
          <div key={i} className="h-full w-full shrink-0 snap-center">
            {s}
          </div>
        ))}
      </div>
      {index > 0 && (
        <button type="button" aria-label="Précédent" onClick={() => go(index - 1)} className={`${arrow} left-2`}>
          ‹
        </button>
      )}
      {index < last && (
        <button type="button" aria-label="Suivant" onClick={() => go(index + 1)} className={`${arrow} right-2`}>
          ›
        </button>
      )}
    </div>
  );
}
