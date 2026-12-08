import { Link } from 'react-router-dom';
import Avatar from '@/components/brand/Avatar';
import { MESSAGES, type AssistantMessage, type ScreenId } from '@/assistant/messages';

interface Props {
  /** Écran dont on affiche le message prédéfini (messages.ts)… */
  screen?: ScreenId;
  /** …ou un message fourni directement (étapes du formulaire). */
  message?: AssistantMessage;
  /** Change à chaque nouveau message pour rejouer l'animation. */
  id?: string;
  /** Version réduite pour les écrans chargés. */
  compact?: boolean;
}

export default function AssistantBubble({ screen, message, id, compact = false }: Props) {
  const msg = message ?? (screen ? MESSAGES[screen] : undefined);
  if (!msg) return null;

  return (
    <div key={id ?? screen} className="animate-pop flex w-full max-w-2xl flex-col gap-3 self-center">
      <div className="flex items-end gap-2 text-left md:gap-3">
        <Avatar className={compact ? 'h-9 w-9 shrink-0 md:h-16 md:w-16' : 'h-14 w-14 shrink-0 md:h-24 md:w-24'} />
        <div
          className={`no-scrollbar overflow-y-auto rounded-3xl border-2 border-brand-soft bg-white shadow-lg shadow-brand/20 ${
            compact ? 'max-h-[18dvh] px-3 py-2 text-[13px] leading-snug md:max-h-[20dvh] md:px-4 md:text-base' : 'max-h-[34dvh] px-4 py-3 text-sm md:max-h-[42dvh] md:px-5 md:py-4 md:text-base'
          }`}
        >
          {msg.title && <p className={`mb-0.5 font-bold ${compact ? 'hidden md:block' : ''}`}>{msg.title}</p>}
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
