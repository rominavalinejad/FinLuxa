import { useState, type ReactNode } from "react";
import { fetchTransactions } from "../../../api/transactions";
import Modal from "../../../components/Modal";
import { toLocalIsoDate } from "../../../lib/dateInput";
import { downloadTextFile, transactionsToCsv } from "../../../lib/exportTransactions";
import type { ToastMessage } from "../../Transactions/cards/Toast";
import { DatabaseIcon, DownloadIcon, RotateCcwIcon } from "../icons";
import SettingsCard from "./SettingsCard";

const BUTTON =
  "flex h-[32px] shrink-0 items-center gap-[6px] rounded-[6px] bg-muted/20 px-[12px] text-[10px] font-medium leading-[normal] outline-none focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-60";

function Row({
  icon,
  title,
  description,
  action,
  last = false,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action: ReactNode;
  last?: boolean;
}) {
  return (
    <div
      className={`flex min-h-[79px] items-center justify-between gap-[24px] pl-[36px] pr-[25px] ${
        last ? "" : "border-b border-muted/20"
      }`}
    >
      <div className="flex items-start gap-[15px]">
        <span className="shrink-0 text-ink">{icon}</span>
        <div>
          <h3 className="text-[15px] font-normal leading-[normal]">{title}</h3>
          <p className="mt-[2px] text-[10px] font-normal leading-[normal] text-muted">{description}</p>
        </div>
      </div>
      {action}
    </div>
  );
}

interface DataCardProps {
  /** Puts Currency / Language / Appearance back to their defaults. Resolves to true when it worked. */
  onResetPreferences: () => Promise<boolean>;
  onToast: (toast: ToastMessage) => void;
}

/**
 * Not in Figma: two everyday actions for the owner's own data.
 * - Export: downloads every transaction as a CSV file (opens in Excel / Sheets).
 * - Reset preferences: back to the default currency, language and appearance (profile and alerts are kept).
 */
export default function DataCard({ onResetPreferences, onToast }: DataCardProps) {
  const [exporting, setExporting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  async function handleExport() {
    setExporting(true);
    try {
      const { transactions } = await fetchTransactions();
      if (transactions.length === 0) {
        onToast({ message: "There are no transactions to export yet." });
        return;
      }
      downloadTextFile(`finluxa-transactions-${toLocalIsoDate(new Date())}.csv`, transactionsToCsv(transactions));
      onToast({ message: `Exported ${transactions.length} transactions` });
    } catch (err) {
      onToast({ message: err instanceof Error ? err.message : "Could not export your transactions.", tone: "error" });
    } finally {
      setExporting(false);
    }
  }

  async function handleReset() {
    const ok = await onResetPreferences();
    setConfirmReset(false);
    if (ok) onToast({ message: "Preferences reset to their defaults" });
  }

  return (
    <SettingsCard title="Data" icon={<DatabaseIcon className="size-[18px]" />}>
      <Row
        icon={<DownloadIcon className="size-[31px]" />}
        title="Export transactions"
        description="Download all your income and expenses as a CSV file."
        action={
          <button type="button" onClick={handleExport} disabled={exporting} className={BUTTON}>
            <DownloadIcon className="size-[14px]" />
            {exporting ? "Preparing…" : "Export CSV"}
          </button>
        }
      />
      <Row
        last
        icon={<RotateCcwIcon className="size-[31px]" />}
        title="Reset preferences"
        description="Go back to the default currency, language and appearance."
        action={
          <button type="button" onClick={() => setConfirmReset(true)} className={BUTTON}>
            <RotateCcwIcon className="size-[14px]" />
            Reset
          </button>
        }
      />

      {confirmReset && (
        <Modal
          title="Reset preferences?"
          subtitle="Currency, language and appearance return to their defaults. Your profile and alerts are not touched."
          width={360}
          onClose={() => setConfirmReset(false)}
        >
          <div className="flex gap-[10px]">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="h-[34px] flex-1 rounded-[7px] border border-[#e9ecf1] text-[10px] font-semibold leading-[normal] outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="h-[34px] flex-1 rounded-[7px] bg-expense text-[10px] font-semibold leading-[normal] text-white outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              Reset preferences
            </button>
          </div>
        </Modal>
      )}
    </SettingsCard>
  );
}
