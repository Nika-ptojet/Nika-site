import InfoSlides, { SlideCard } from '@/components/layout/InfoSlides';
import { PARTNERS } from '@/content/siteContent';

export default function Partners() {
  const empty = PARTNERS.length === 0;
  return (
    <InfoSlides
      title="Nos partenaires"
      screen={empty ? 'info.partners.empty' : 'info.partners'}
      slides={
        empty
          ? [
              <SlideCard key="empty">
                <p className="text-center">Nos partenaires seront présentés ici très bientôt.</p>
              </SlideCard>,
            ]
          : PARTNERS.map((p) => (
              <SlideCard key={p.name}>
                <h2 className="mb-2 font-display text-2xl">{p.name}</h2>
                <p>{p.role}</p>
              </SlideCard>
            ))
      }
    />
  );
}
