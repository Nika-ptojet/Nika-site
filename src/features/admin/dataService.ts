import { Query } from 'appwrite';
import { ID, tablesDB } from '@/lib/appwrite';
import { DATABASE_ID } from '@/lib/constants';

export { Query };

export async function listRows<T>(tableId: string, queries: string[] = []): Promise<T[]> {
  const res = await tablesDB.listRows({ databaseId: DATABASE_ID, tableId, queries });
  return res.rows as unknown as T[];
}

export const createRow = (tableId: string, data: Record<string, unknown>) =>
  tablesDB.createRow({ databaseId: DATABASE_ID, tableId, rowId: ID.unique(), data });

export const updateRow = (tableId: string, rowId: string, data: Record<string, unknown>) =>
  tablesDB.updateRow({ databaseId: DATABASE_ID, tableId, rowId, data });

export const deleteRow = (tableId: string, rowId: string) =>
  tablesDB.deleteRow({ databaseId: DATABASE_ID, tableId, rowId });
