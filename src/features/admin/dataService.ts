import { Query } from 'appwrite';
import { ID, tablesDB } from '@/lib/appwrite';
import { DATABASE_ID } from '@/lib/constants';

export { Query };

export async function listRows<T>(tableId: string, queries: string[] = []): Promise<T[]> {
  const res = await tablesDB.listRows({ databaseId: DATABASE_ID, tableId, queries });
  return res.rows as unknown as T[];
}

/** Droit de lecture donné aux agents sur une ligne précise (la table doit avoir la sécurité par ligne activée). */
export const AGENT_READ = ['read("label:agent")'];

/** `permissions` : droits propres à la ligne (en plus de ceux de la table). */
export const createRow = (tableId: string, data: Record<string, unknown>, permissions?: string[]) =>
  tablesDB.createRow({ databaseId: DATABASE_ID, tableId, rowId: ID.unique(), data, ...(permissions && { permissions }) });

/** `permissions` : remplace les droits propres à la ligne ([] = aucun droit supplémentaire). Omis = inchangés. */
export const updateRow = (tableId: string, rowId: string, data: Record<string, unknown>, permissions?: string[]) =>
  tablesDB.updateRow({ databaseId: DATABASE_ID, tableId, rowId, data, ...(permissions && { permissions }) });

export const deleteRow = (tableId: string, rowId: string) =>
  tablesDB.deleteRow({ databaseId: DATABASE_ID, tableId, rowId });
