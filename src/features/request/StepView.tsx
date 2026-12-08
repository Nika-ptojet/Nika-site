import { Link } from 'react-router-dom';
import Field, { inputClass } from '@/components/ui/Field';
import FileDrop from '@/components/ui/FileDrop';
import { STEP_MESSAGES } from '@/features/request/stepMessages';
import { CATEGORY_LABEL, SERVICES } from '@/features/request/labels';
import { summaryLines } from '@/features/request/requestService';
import { toggleModel, type SelectedModel } from '@/features/request/selectedModels';
import type { FormState, StepId, UpdateForm } from '@/features/request/types';
import type { Category } from '@/types';

interface Props {
  id: StepId;
  form: FormState;
  update: UpdateForm;
  models: SelectedModel[];
  blocked: { msg: string; count: number } | null; // non nul seulement pour l'étape affichée
  sendInfo?: string; // texte d'avancement pendant l'envoi
}

const today = () => new Date().toISOString().slice(0, 10);

export default function StepView({ id, form, update, models, blocked, sendInfo }: Props) {
  return (
    <div
      key={blocked?.count ?? 0}
      className={`rounded-3xl border-2 border-brand-soft bg-white p-4 shadow-md md:p-6 ${blocked ? 'animate-shake' : ''}`}
    >
      <h2 className="mb-3 font-display text-2xl md:text-3xl">{STEP_MESSAGES[id].title}</h2>
      <div className="space-y-3">{body()}</div>
      {blocked && <p className="mt-3 font-bold text-berry">{blocked.msg}</p>}
    </div>
  );

  function body() {
    switch (id) {
      case 'category':
        return (Object.keys(CATEGORY_LABEL) as Category[]).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => update('category', c)}
            className={`w-full rounded-2xl border-2 px-4 py-3 text-left font-bold ${
              form.category === c ? 'border-brand-deep bg-brand-deep text-white' : 'border-brand-soft bg-white'
            }`}
          >
            {CATEGORY_LABEL[c]}
          </button>
        ));
      case 'space':
        return (
          <FileDrop
            required
            label="Photos ou vidéo de votre espace"
            hint="Plusieurs photos bien éclairées, ou une courte vidéo (50 Mo maximum par fichier)."
            accept="image/*,video/*"
            files={form.spaceFiles}
            onChange={(f) => update('spaceFiles', f)}
          />
        );
      case 'idea':
        return (
          <>
            <Field label="Ce que vous souhaitez" required={form.category === 'decoration'}>
              <textarea
                rows={3}
                className={inputClass}
                value={form.description}
                onChange={(e) => update('description', e.target.value)}
                placeholder="Couleurs, thème, ambiance…"
              />
            </Field>
            <div>
              <p className="mb-1 text-sm font-bold">Nos modèles choisis</p>
              <div className="flex flex-wrap items-center gap-2">
                {models.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleModel(m)}
                    className="rounded-full bg-brand-soft px-3 py-1.5 text-sm font-bold"
                  >
                    {m.title} ×
                  </button>
                ))}
                <Link to="/modeles" target="_blank" className="rounded-full border-2 border-brand-deep px-3 py-1.5 text-sm font-bold text-brand-deep">
                  Parcourir nos modèles (nouvel onglet)
                </Link>
              </div>
            </div>
            <FileDrop
              label="Vos images d’inspiration (facultatif)"
              accept="image/*"
              files={form.refFiles}
              onChange={(f) => update('refFiles', f)}
            />
          </>
        );
      case 'where_when':
        return (
          <>
            <Field label="Lieu de la prestation" required>
              <input className={inputClass} value={form.location} onChange={(e) => update('location', e.target.value)} placeholder="Quartier, ville, adresse…" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Date" required>
                <input type="date" min={today()} className={inputClass} value={form.date} onChange={(e) => update('date', e.target.value)} />
              </Field>
              <Field label="Heure" required>
                <input type="time" className={inputClass} value={form.time} onChange={(e) => update('time', e.target.value)} />
              </Field>
            </div>
          </>
        );
      case 'event_type':
        return (
          <>
            <Field label="Type d’événement" required>
              <input className={inputClass} value={form.eventType} onChange={(e) => update('eventType', e.target.value)} placeholder="Mariage, anniversaire, baptême…" />
            </Field>
            <FileDrop
              label="Document de l’événement (facultatif)"
              accept="image/*,.pdf,.doc,.docx"
              files={form.docFiles}
              max={3}
              onChange={(f) => update('docFiles', f)}
            />
          </>
        );
      case 'event_when':
        return (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Date" required>
                <input type="date" min={today()} className={inputClass} value={form.date} onChange={(e) => update('date', e.target.value)} />
              </Field>
              <Field label="Heure (facultatif)">
                <input type="time" className={inputClass} value={form.time} onChange={(e) => update('time', e.target.value)} />
              </Field>
            </div>
            <Field label="Lieu de l’événement" required>
              <input className={inputClass} value={form.location} onChange={(e) => update('location', e.target.value)} placeholder="Salle, quartier, ville…" />
            </Field>
          </>
        );
      case 'services':
        return SERVICES.map((s) => {
          const on = form.smallServices.includes(s.id);
          return (
            <label key={s.id} className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-brand-soft px-4 py-3 font-bold">
              <input
                type="checkbox"
                className="h-5 w-5 accent-brand-deep"
                checked={on}
                onChange={() => update('smallServices', on ? form.smallServices.filter((x) => x !== s.id) : [...form.smallServices, s.id])}
              />
              {s.label}
            </label>
          );
        });
      case 'small_extra':
        return (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Date (facultatif)">
                <input type="date" min={today()} className={inputClass} value={form.date} onChange={(e) => update('date', e.target.value)} />
              </Field>
              <Field label="Lieu (facultatif)">
                <input className={inputClass} value={form.location} onChange={(e) => update('location', e.target.value)} />
              </Field>
            </div>
            <Field label="Précisions (facultatif)">
              <textarea rows={3} className={inputClass} value={form.note} onChange={(e) => update('note', e.target.value)} />
            </Field>
          </>
        );
      case 'contact':
        return (
          <>
            <Field label="Votre nom" required>
              <input className={inputClass} value={form.clientName} onChange={(e) => update('clientName', e.target.value)} autoComplete="name" />
            </Field>
            <Field label="Votre numéro WhatsApp" required>
              <input type="tel" className={inputClass} value={form.clientPhone} onChange={(e) => update('clientPhone', e.target.value)} autoComplete="tel" placeholder="+229 …" />
            </Field>
          </>
        );
      case 'review':
        return (
          <>
            <dl className="space-y-1 text-sm md:text-base">
              {summaryLines(form, models).map(([k, v]) => (
                <div key={k} className="flex gap-2">
                  <dt className="w-32 shrink-0 font-bold">{k}</dt>
                  <dd className="min-w-0 break-words">{v}</dd>
                </div>
              ))}
            </dl>
            {sendInfo && <p className="font-bold text-brand-deep">{sendInfo}</p>}
          </>
        );
    }
  }
}
