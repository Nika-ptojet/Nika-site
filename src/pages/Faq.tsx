import InfoSlides, { SlideCard } from '@/components/layout/InfoSlides';
import { FAQ } from '@/content/siteContent';

export default function Faq() {
  return (
    <InfoSlides
      title="Questions fréquentes"
      screen="info.faq"
      slides={FAQ.map((f) => (
        <SlideCard key={f.q}>
          <h2 className="mb-3 font-display text-xl md:text-2xl">{f.q}</h2>
          <p className="leading-relaxed">{f.a}</p>
        </SlideCard>
      ))}
    />
  );
}
