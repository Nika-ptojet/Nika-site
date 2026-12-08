import { useState } from 'react';
import InfoSlides, { SlideCard } from '@/components/layout/InfoSlides';
import SuggestionForm from '@/features/info/SuggestionForm';
import { CONTACT } from '@/content/siteContent';
import { whatsappLink } from '@/lib/whatsapp';

export default function Contact() {
  const [sent, setSent] = useState(false);

  return (
    <InfoSlides
      title="Contact & suggestion"
      screen={(i) => (sent ? 'info.suggestion.sent' : i === 1 ? 'info.suggestion' : 'info.contact')}
      slides={[
        <SlideCard key="contact">
          <h2 className="mb-3 font-display text-xl md:text-2xl">Nous joindre</h2>
          <div className="flex flex-wrap gap-2">
            <a href={whatsappLink()} target="_blank" rel="noreferrer" className="rounded-full bg-leaf px-5 py-2.5 font-bold text-ink">
              WhatsApp {CONTACT.phoneDisplay}
            </a>
            <a href={`tel:${CONTACT.phoneTel}`} className="rounded-full border-2 border-brand-deep px-5 py-2.5 font-bold text-brand-deep">
              Appeler
            </a>
          </div>
          <ul className="mt-4 space-y-1">
            {CONTACT.socials.map((s) => (
              <li key={s.label}>
                <b>{s.label} :</b>{' '}
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noreferrer" className="font-bold text-brand-deep underline">
                    {s.handle}
                  </a>
                ) : (
                  s.handle
                )}
              </li>
            ))}
          </ul>
        </SlideCard>,
        <SlideCard key="suggestion">
          <SuggestionForm onSent={setSent} />
        </SlideCard>,
      ]}
    />
  );
}
