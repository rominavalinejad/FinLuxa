import { useCallback, useEffect, useState } from "react";
import { fetchSettings } from "../api/settings";
import {
  createTransaction,
  deleteTransaction,
  fetchTransactions,
  restoreTransaction as restoreTransactionApi,
  updateTransaction as updateTransactionApi,
} from "../api/transactions";
import type { NewTransaction, Transaction, TransactionsData } from "../types/transactions";

interface State {
  data: TransactionsData | null;
  loading: boolean;
  error: string | null;
}

const DEFAULT_CURRENCY = "IRR";

export function useTransactions() {
  const [state, setState] = useState<State>({ data: null, loading: true, error: null });
  /** ISO 4217 code from Settings > Preferences. */
  const [currency, setCurrency] = useState(DEFAULT_CURRENCY);

  useEffect(() => {
    let cancelled = false;
    fetchTransactions()
      .then((data) => !cancelled && setState({ data, loading: false, error: null }))
      .catch((err: Error) => !cancelled && setState({ data: null, loading: false, error: err.message }));
    // A failing settings request must not break the page: keep the default currency.
    fetchSettings()
      .then((settings) => !cancelled && setCurrency(settings.preferences.currency))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const patchList = useCallback((change: (list: Transaction[]) => Transaction[]) => {
    setState((prev) =>
      prev.data ? { ...prev, data: { ...prev.data, transactions: change(prev.data.transactions) } } : prev,
    );
  }, []);

  /** Every action below throws on failure so the caller can show the message. */
  const addTransaction = useCallback(
    async (input: NewTransaction) => {
      const created = await createTransaction(input);
      patchList((list) => [created, ...list]);
    },
    [patchList],
  );

  const updateTransaction = useCallback(
    async (id: string, input: NewTransaction) => {
      const updated = await updateTransactionApi(id, input);
      patchList((list) => list.map((item) => (item.id === id ? updated : item)));
    },
    [patchList],
  );

  const removeTransaction = useCallback(
    async (id: string) => {
      await deleteTransaction(id);
      patchList((list) => list.filter((item) => item.id !== id));
    },
    [patchList],
  );

  const restoreTransaction = useCallback(
    async (item: Transaction) => {
      const restored = await restoreTransactionApi(item);
      patchList((list) => (list.some((existing) => existing.id === restored.id) ? list : [restored, ...list]));
    },
    [patchList],
  );

  return { ...state, currency, addTransaction, updateTransaction, removeTransaction, restoreTransaction };
}
