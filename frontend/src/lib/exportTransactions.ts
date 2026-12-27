import { toLocalIsoDate } from "./dateInput";
import type { Transaction } from "../types/transactions";

const csvCell = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;

const pad = (value: number) => String(value).padStart(2, "0");

/** CSV with one row per transaction, newest first. Amounts are plain numbers (no symbol, no separators). */
export function transactionsToCsv(list: Transaction[]): string {
  const rows = [...list].sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime());
  const lines = [["Date", "Time", "Title", "Type", "Category", "Amount", "Note"].map(csvCell).join(",")];
  for (const item of rows) {
    const at = new Date(item.occurredAt);
    lines.push(
      [
        toLocalIsoDate(at),
        `${pad(at.getHours())}:${pad(at.getMinutes())}`,
        item.title,
        item.type,
        item.categoryName,
        item.amount,
        item.note ?? "",
      ]
        .map(csvCell)
        .join(","),
    );
  }
  return lines.join("\r\n");
}

/** Saves text as a file through the browser (a BOM is added so Excel reads non-English text correctly). */
export function downloadTextFile(filename: string, content: string, mime = "text/csv;charset=utf-8"): void {
  const blob = new Blob(["\uFEFF", content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
