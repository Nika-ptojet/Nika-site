import { useSyncExternalStore } from 'react';

// Modèles choisis dans la galerie, gardés pour la demande de prestation (phase 5).
export interface SelectedModel {
  id: string;
  title: string;
}

const KEY = 'nika.selectedModels';
const listeners = new Set<() => void>();

function read(): SelectedModel[] {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? '[]') as SelectedModel[];
  } catch {
    return [];
  }
}

let cache: SelectedModel[] = read();

function write(next: SelectedModel[]) {
  cache = next;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* stockage indisponible : on garde la sélection en mémoire */
  }
  listeners.forEach((l) => l());
}

export function toggleModel(model: SelectedModel) {
  write(cache.some((m) => m.id === model.id) ? cache.filter((m) => m.id !== model.id) : [...cache, model]);
}

export function clearModels() {
  write([]);
}

export function useSelectedModels(): SelectedModel[] {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => cache,
  );
}
