import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { stepsFor, validate } from '@/features/request/steps';
import { useSelectedModels } from '@/features/request/selectedModels';
import { EMPTY_FORM, type FormState, type UpdateForm } from '@/features/request/types';
import type { Category } from '@/types';

const CATEGORIES: Category[] = ['decoration', 'evenement', 'petites_prestations'];

export function useRequestForm() {
  const [params] = useSearchParams();
  const raw = params.get('categorie');
  const preset = CATEGORIES.find((c) => c === raw) ?? null;

  const [askCategory] = useState(preset === null);
  const [form, setForm] = useState<FormState>({ ...EMPTY_FORM, category: preset });
  const [index, setIndex] = useState(0);
  const [blocked, setBlocked] = useState<{ msg: string; count: number } | null>(null);
  const models = useSelectedModels();

  const steps = stepsFor(form.category, askCategory);
  const step = steps[Math.min(index, steps.length - 1)];

  const update: UpdateForm = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setBlocked(null);
  };

  /** Passe à l'étape suivante seulement si l'étape actuelle est complète. */
  const next = (): boolean => {
    const err = validate(step, form, models.length);
    if (err) {
      setBlocked((b) => ({ msg: err, count: (b?.count ?? 0) + 1 }));
      return false;
    }
    setBlocked(null);
    setIndex((i) => Math.min(i + 1, steps.length - 1));
    return true;
  };

  const prev = () => {
    setBlocked(null);
    setIndex((i) => Math.max(0, i - 1));
  };

  return { form, update, steps, step, index: steps.indexOf(step), blocked, next, prev, models };
}
