import { useCallback, useEffect, useState } from 'react';
import { listRows } from '@/features/admin/dataService';
import { errMsg } from '@/features/admin/format';

/** Charge une table. `queries` doit être une constante définie hors du composant. `pollMs` > 0 : rechargement automatique. */
export function useRows<T>(tableId: string, queries: string[], pollMs = 0) {
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    try {
      setRows(await listRows<T>(tableId, queries));
      setError('');
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, [tableId, queries]);

  useEffect(() => {
    void reload();
    if (!pollMs) return;
    const t = setInterval(() => void reload(), pollMs);
    return () => clearInterval(t);
  }, [reload, pollMs]);

  return { rows, loading, error, reload };
}
