import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { balanceWalletIcon, cashFlowIcon } from "../../assets";
import Modal from "../../components/Modal";
import { useCompare } from "../../context/CompareContext";
import { usePeriod } from "../../context/PeriodContext";
import { useTransactions } from "../../hooks/useTransactions";
import { compareLabel, compareTotals } from "../../lib/compare";
import { toLocalIsoDate } from "../../lib/dateInput";
import { currencySymbol } from "../../lib/money";
import { filtersFromSearch } from "../../lib/transactionLinks";
import {
  PAGE_SIZE,
  type TransactionFilters,
  applyFilters,
  categoryKey,
  summarize,
} from "../../lib/transactionFilters";
import type { Transaction } from "../../types/transactions";
import AddTransactionPanel from "./cards/AddTransactionPanel";
import FilterBar from "./cards/FilterBar";
import SummaryCard from "./cards/SummaryCard";
import Toast from "./cards/Toast";
import TransactionsTable from "./cards/TransactionsTable";

interface ToastState {
  message: string;
  tone?: "default" | "error";
  undo?: () => void;
}

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
const errorMessage = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback);

/**
 * Figma Transactions frame: three summary cards, search + filters, the table, and the
 * "Add New Transaction" panel on the right (270px, 27px gap). The cards follow the app-wide month
 * (Home's Date selector) and the baseline chosen in the Header's Compare control; the table follows its
 * own Type / Category / Date filters and Title search.
 *
 * Row actions (not in Figma): Edit (reuses the right panel), Duplicate, Show only this category,
 * Delete with Undo, and reading a note.
 */
export default function TransactionsPage() {
  const { data, currency, loading, error, addTransaction, updateTransaction, removeTransaction, restoreTransaction } =
    useTransactions();
  const { period } = usePeriod();
  const { mode } = useCompare();
  // Links from AI Insights can open this page with filters already applied (?search=…&type=…&category=…).
  const { search: urlSearch } = useLocation();
  const [filters, setFilters] = useState<TransactionFilters>(() => filtersFromSearch(urlSearch));
  const [page, setPage] = useState(1);
  // Open by default, like the Figma frame.
  const [panelOpen, setPanelOpen] = useState(true);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [noteFor, setNoteFor] = useState<Transaction | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Messages disappear on their own; the ones with an Undo stay a little longer.
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), toast.undo ? 6000 : 3500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const transactions = data?.transactions;
  const categories = data?.categories;
  const symbol = currencySymbol(currency);

  const summary = useMemo(() => summarize(transactions ?? [], period), [transactions, period]);
  const change = useMemo(() => compareTotals(transactions ?? [], period, mode), [transactions, period, mode]);
  const filtered = useMemo(() => applyFilters(transactions ?? [], filters), [transactions, filters]);
  const categoriesForType = useMemo(
    () => (categories ?? []).filter((category) => filters.type === "all" || category.type === filters.type),
    [categories, filters.type],
  );

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function updateFilters(patch: Partial<TransactionFilters>) {
    setFilters((prev) => {
      const next = { ...prev, ...patch };
      // A selected category that does not belong to the new Type is dropped.
      if (patch.type && next.categoryKey !== "all" && patch.type !== "all" && !next.categoryKey.startsWith(`${patch.type}:`)) {
        next.categoryKey = "all";
      }
      return next;
    });
    setPage(1);
  }

  function closePanel() {
    setPanelOpen(false);
    setEditing(null);
  }

  function handleEdit(item: Transaction) {
    setEditing(item);
    setPanelOpen(true);
  }

  async function handleDuplicate(item: Transaction) {
    try {
      // The copy is dated today, with the same title, category, amount and note.
      await addTransaction({
        title: item.title,
        type: item.type,
        amount: item.amount,
        date: toLocalIsoDate(new Date()),
        categoryId: item.categoryId,
        note: item.note,
      });
      setToast({ message: `Duplicated “${item.title}” (dated today)` });
    } catch (err) {
      setToast({ message: errorMessage(err, "Could not duplicate the transaction."), tone: "error" });
    }
  }

  async function handleDelete(item: Transaction) {
    try {
      await removeTransaction(item.id);
      if (editing?.id === item.id) closePanel();
      setToast({
        message: `Deleted “${item.title}”`,
        undo: () => {
          restoreTransaction(item)
            .then(() => setToast({ message: "Transaction restored" }))
            .catch((err) => setToast({ message: errorMessage(err, "Could not restore it."), tone: "error" }));
        },
      });
    } catch (err) {
      setToast({ message: errorMessage(err, "Could not delete the transaction."), tone: "error" });
    }
  }

  function handleShowCategory(item: Transaction) {
    updateFilters({ type: item.type, categoryKey: categoryKey({ id: item.categoryId, type: item.type }) });
  }

  if (error) return <p role="alert">{error}</p>;
  if (loading && !data) return <p>Loading…</p>;
  if (!data) return null;

  const label = compareLabel(mode);

  return (
    <div className="flex items-stretch gap-[27px]">
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="grid grid-cols-3 gap-[20px]">
          <SummaryCard title="Total Income" value={summary.income} percent={change.income} compareLabel={label} tone="brand" icon={balanceWalletIcon} />
          <SummaryCard title="Total Expenses" value={summary.expense} percent={change.expense} compareLabel={label} tone="expense" icon={balanceWalletIcon} />
          <SummaryCard title="Net Flow" value={summary.netFlow} percent={change.netFlow} compareLabel={label} tone="netflow" icon={cashFlowIcon} />
        </div>

        <div className="mt-[22px]">
          <FilterBar
            filters={filters}
            categories={categoriesForType}
            onChange={updateFilters}
            onAdd={
              panelOpen
                ? undefined
                : () => {
                    setEditing(null);
                    setPanelOpen(true);
                  }
            }
          />
        </div>

        <div className="mt-[23px] flex flex-1 flex-col">
          <TransactionsTable
            rows={rows}
            total={filtered.length}
            page={currentPage}
            pageCount={pageCount}
            currencySymbol={symbol}
            activeId={editing?.id ?? null}
            onPageChange={setPage}
            onEdit={handleEdit}
            onDuplicate={handleDuplicate}
            onDelete={handleDelete}
            onShowCategory={handleShowCategory}
            onViewNote={setNoteFor}
          />
        </div>
      </div>

      {panelOpen && (
        <AddTransactionPanel
          key={editing?.id ?? "new"}
          categories={data.categories}
          currencySymbol={symbol}
          editing={editing}
          onSubmit={addTransaction}
          onUpdate={updateTransaction}
          onClose={closePanel}
        />
      )}

      {noteFor && (
        <Modal
          title={noteFor.title}
          subtitle={`${noteFor.categoryName} · ${dateFormat.format(new Date(noteFor.occurredAt))}`}
          width={360}
          onClose={() => setNoteFor(null)}
        >
          <p className="whitespace-pre-wrap rounded-[12px] bg-page px-[16px] py-[14px] text-[11px] font-normal leading-[1.7]">
            {noteFor.note}
          </p>
          <div className="mt-[18px] flex gap-[10px]">
            <button
              type="button"
              onClick={() => setNoteFor(null)}
              className="h-[34px] flex-1 rounded-[7px] border border-[#e9ecf1] text-[10px] font-semibold leading-[normal] outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                const target = noteFor;
                setNoteFor(null);
                handleEdit(target);
              }}
              className="h-[34px] flex-1 rounded-[7px] bg-sidebar text-[10px] font-semibold leading-[normal] text-white outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              Edit transaction
            </button>
          </div>
        </Modal>
      )}

      {toast && <Toast message={toast.message} tone={toast.tone} onAction={toast.undo} />}
    </div>
  );
}
