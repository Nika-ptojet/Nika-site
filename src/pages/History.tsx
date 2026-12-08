import InfoSlides, { SlideCard } from '@/components/layout/InfoSlides';
import { HISTORY } from '@/content/siteContent';

export default function History() {
  return (
    <InfoSlides
      title="Histoire de NIKA DECO"
      screen="info.history"
      slides={HISTORY.map((h) => (
        <SlideCard key={h.title}>
          <h2 className="mb-3 font-display text-xl md:text-2xl">{h.title}</h2>
          <p className="leading-relaxed">{h.text}</p>
        </SlideCard>
      ))}
    />
  );
}
