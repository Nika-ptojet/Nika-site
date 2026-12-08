import { Link } from 'react-router-dom';
import Avatar from '@/components/brand/Avatar';
import { useAssistant } from '@/assistant/useAssistant';
import type { ScreenId } from '@/assistant/messages';

export default function AssistantBubble({ screen }: { screen: ScreenId }) {
  const msg = useAssistant(screen);

  return (
    // key = écran : le message se rejoue à chaque changement d'écran
    <div key={screen} className="animate-pop flex w-full max-w-2xl flex-col gap-3">
      <div className="flex items-end gap-3 text-left">
        <Avatar className="h-16 w-16 shrink-0 md:h-24 md:w-24" />
        <div className="max-h-[42dvh] overflow-y-auto rounded-3xl border-2 border-brand-soft bg-white px-5 py-4 shadow-lg shadow-brand/20">
          {msg.title && <p className="mb-1 font-bold">{msg.title}</p>}
          <p className="leading-snug">{msg.text}</p>
          {msg.items && (
            <ul className="mt-2 space-y-1 text-sm leading-snug">
              {msg.items.map((it) => (
                <li key={it.label}>
                  <b>{it.label}</b> : {it.desc}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {msg.choices && (
        <div className="flex flex-wrap justify-center gap-2">
          {msg.choices.map((c) => (
            <Link
              key={c.label}
              to={c.to}
              className="rounded-full border-2 border-brand-deep bg-white px-5 py-2.5 font-bold text-brand-deep transition hover:bg-brand-deep hover:text-white"
            >
              {c.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
