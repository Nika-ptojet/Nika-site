import { ID, storage, tablesDB } from '@/lib/appwrite';
import { BUCKET_FILES, DATABASE_ID, TABLES } from '@/lib/constants';
import { whatsappLink } from '@/lib/whatsapp';
import { CATEGORY_LABEL, SERVICE_LABEL } from '@/features/request/labels';
import type { FormState } from '@/features/request/types';
import type { SelectedModel } from '@/features/request/selectedModels';

const frDate = (iso: string) => iso.split('-').reverse().join('/');
const fileCount = (s: FormState) => s.spaceFiles.length + s.refFiles.length + s.docFiles.length;

/** Récapitulatif lisible (écran de relecture et message WhatsApp). */
export function summaryLines(s: FormState, models: SelectedModel[]): [string, string][] {
  const out: [string, string][] = [];
  if (s.category) out.push(['Prestation', CATEGORY_LABEL[s.category]]);
  if (s.smallServices.length) out.push(['Services', s.smallServices.map((x) => SERVICE_LABEL[x]).join(', ')]);
  if (s.eventType.trim()) out.push(['Événement', s.eventType.trim()]);
  if (s.description.trim()) out.push(['Description', s.description.trim()]);
  if (models.length) out.push(['Modèles choisis', models.map((m) => m.title).join(', ')]);
  if (s.location.trim()) out.push(['Lieu', s.location.trim()]);
  if (s.date) out.push(['Date', frDate(s.date) + (s.time ? ` à ${s.time}` : '')]);
  if (s.note.trim()) out.push(['Précisions', s.note.trim()]);
  if (fileCount(s)) out.push(['Fichiers joints', String(fileCount(s))]);
  out.push(['Nom', s.clientName.trim()], ['Téléphone', s.clientPhone.trim()]);
  return out;
}

export function buildWhatsAppText(s: FormState, models: SelectedModel[], requestId: string | null): string {
  const lines = summaryLines(s, models).map(([k, v]) => `${k} : ${v.length > 500 ? v.slice(0, 500) + '…' : v}`);
  return [
    'Bonjour NIKA DECO, voici ma demande de prestation :',
    ...lines,
    ...(requestId ? [`Réf. demande : ${requestId}`] : []),
  ].join('\n');
}

export const whatsappUrlFor = (s: FormState, models: SelectedModel[], requestId: string | null) =>
  whatsappLink(buildWhatsAppText(s, models, requestId));

/** Envoie les fichiers puis enregistre la demande. Renvoie l'identifiant de la demande. */
export async function submitRequest(
  s: FormState,
  models: SelectedModel[],
  onProgress: (done: number, total: number) => void,
): Promise<string> {
  const files = [...s.spaceFiles, ...s.refFiles, ...s.docFiles];
  const fileIds: string[] = [];
  for (let i = 0; i < files.length; i++) {
    const uploaded = await storage.createFile({ bucketId: BUCKET_FILES, fileId: ID.unique(), file: files[i] });
    fileIds.push(uploaded.$id);
    onProgress(i + 1, files.length);
  }

  const description = [
    s.description.trim(),
    s.note.trim() && `Précisions : ${s.note.trim()}`,
    files.length &&
      `[Fichiers : espace ${s.spaceFiles.length}, inspiration ${s.refFiles.length}, document ${s.docFiles.length}]`,
  ]
    .filter(Boolean)
    .join('\n')
    .slice(0, 4900);

  const data: Record<string, unknown> = {
    category: s.category,
    client_name: s.clientName.trim(),
    client_phone: s.clientPhone.trim(),
    source: 'site',
    status: 'nouvelle',
  };
  if (s.smallServices.length) data.small_services = s.smallServices;
  if (s.eventType.trim()) data.event_type = s.eventType.trim();
  if (description) data.description = description;
  if (s.location.trim()) data.location = s.location.trim();
  if (s.date) data.desired_date = `${s.date}T00:00:00.000+00:00`;
  if (s.time) data.desired_time = s.time;
  if (fileIds.length) data.file_ids = fileIds;
  if (models.length) data.model_refs = models.map((m) => m.id);

  const row = await tablesDB.createRow({
    databaseId: DATABASE_ID,
    tableId: TABLES.requests,
    rowId: ID.unique(),
    data,
  });
  return row.$id;
}
