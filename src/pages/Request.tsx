import { useState } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '@/components/layout/AppShell';
import AssistantBubble from '@/assistant/AssistantBubble';
import SwipeStepper from '@/components/swipe/SwipeStepper';
import StepView from '@/features/request/StepView';
import { useRequestForm } from '@/features/request/useRequestForm';
import { STEP_MESSAGES, REQUEST_MESSAGES } from '@/features/request/stepMessages';
import { submitRequest, whatsappUrlFor } from '@/features/request/requestService';
import { clearModels } from '@/features/request/selectedModels';

type Status = 'idle' | 'sending' | 'done' | 'error';

export default function Request() {
  const { form, update, steps, step, index, blocked, next, prev, models } = useRequestForm();
  const [status, setStatus] = useState<Status>('idle');
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [sentUrl, setSentUrl] = useState('');

  const submit = async () => {
    setStatus('sending');
    setProgress({ done: 0, total: 0 });
    try {
      const id = await submitRequest(form, models, (done, total) => setProgress({ done, total }));
      setSentUrl(whatsappUrlFor(form, models, id));
      clearModels();
      setStatus('done');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'done') {
    return (
      <AppShell>
        <div className="flex w-full max-w-xl flex-col items-center gap-4 text-center">
          <h1 className="font-display text-3xl">Demande enregistrée</h1>
          <AssistantBubble message={REQUEST_MESSAGES.done} id="done" />
          <a
            href={sentUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-leaf px-8 py-4 text-lg font-bold text-ink shadow-md"
          >
            Continuer sur WhatsApp
          </a>
          <Link to="/" className="font-bold text-brand-deep underline">
            Retour à l’accueil
          </Link>
        </div>
      </AppShell>
    );
  }

  const isReview = step === 'review';
  const sending = status === 'sending';
  const sendInfo = sending
    ? progress.total > 0
      ? `Envoi des fichiers : ${progress.done} / ${progress.total}…`
      : 'Envoi en cours…'
    : undefined;

  const message =
    status === 'error'
      ? REQUEST_MESSAGES.error
      : sending
        ? REQUEST_MESSAGES.sending
        : blocked
          ? {
              title: blocked.count >= 2 ? 'Un instant !' : 'Il manque quelque chose',
              text:
                blocked.count >= 2
                  ? `${blocked.msg} Je ne peux pas vous laisser avancer sans cela : remplissez ce champ, ou revenez en arrière si vous voulez revoir l’étape précédente.`
                  : blocked.msg,
            }
          : STEP_MESSAGES[step];
  const bubbleId = `${status}-${step}-${blocked?.count ?? 0}`;

  return (
    <AppShell>
      <div className="flex h-full w-full max-w-3xl flex-col gap-2 py-1">
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold">
            Étape {index + 1} sur {steps.length}
          </span>
          <div className="h-2.5 flex-1 rounded-full bg-brand-soft">
            <div className="h-2.5 rounded-full bg-brand-deep transition-all" style={{ width: `${((index + 1) / steps.length) * 100}%` }} />
          </div>
        </div>

        <SwipeStepper
          index={index}
          onSwipeNext={() => !sending && !isReview && next()}
          onSwipePrev={() => !sending && prev()}
          className="min-h-0 flex-1"
        >
          {steps.map((id) => (
            <StepView
              key={id}
              id={id}
              form={form}
              update={update}
              models={models}
              blocked={id === step ? blocked : null}
              sendInfo={id === 'review' ? sendInfo : undefined}
            />
          ))}
        </SwipeStepper>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={prev}
            disabled={index === 0 || sending}
            className="rounded-full border-2 border-brand-deep bg-white px-4 py-2 text-sm font-bold text-brand-deep disabled:opacity-40 md:px-5 md:py-2.5 md:text-base"
          >
            ← Retour
          </button>
          {status === 'error' && (
            <a
              href={whatsappUrlFor(form, models, null)}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-leaf px-4 py-2.5 text-sm font-bold text-ink"
            >
              Envoyer sur WhatsApp sans les fichiers
            </a>
          )}
          {isReview ? (
            <button
              type="button"
              onClick={submit}
              disabled={sending}
              className="rounded-full bg-brand-deep px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60 md:px-6 md:py-3 md:text-base"
            >
              {sending ? 'Envoi…' : status === 'error' ? 'Réessayer' : 'Envoyer ma demande'}
            </button>
          ) : (
            <button type="button" onClick={next} className="rounded-full bg-brand-deep px-5 py-2.5 text-sm font-bold text-white md:px-6 md:py-3 md:text-base">
              Suivant →
            </button>
          )}
        </div>

        <AssistantBubble message={message} id={bubbleId} compact />
      </div>
    </AppShell>
  );
}
