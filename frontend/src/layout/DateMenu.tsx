import { useState } from "react";
import { CalendarIcon } from "../components/icons";
import { currentPeriod, formatPeriod } from "../lib/date";
import type { Period } from "../types/home";
import HeaderPopover from "./HeaderPopover";
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "./headerIcons";
import { PANEL, TRIGGER_ICON } from "./headerStyles";

const MIN_YEAR = 2000;
const MAX_YEAR = 2100;

const monthFormat = new Intl.DateTimeFormat("en-US", { month: "short" });
const MONTHS = Array.from({ length: 12 }, (_, index) => monthFormat.format(new Date(2000, index, 1)));

const YEAR_BUTTON =
  "flex size-[32px] items-center justify-center rounded-full text-ink outline-none transition-colors hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-netflow disabled:opacity-30 disabled:hover:bg-transparent";

interface DatePanelProps {
  period: Period;
  onPick: (period: Period) => void;
}

/** Month / year picker. Starts on the year of the selected period every time it opens. */
function DatePanel({ period, onPick }: DatePanelProps) {
  const [viewYear, setViewYear] = useState(period.year);
  const today = currentPeriod();

  return (
    <div className="w-[304px] p-[16px]">
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous year"
          disabled={viewYear <= MIN_YEAR}
          onClick={() => setViewYear((year) => year - 1)}
          className={YEAR_BUTTON}
        >
          <ChevronLeftIcon className="size-[16px]" />
        </button>
        <div className="text-center">
          <p className="text-[15px] font-semibold leading-[normal]">{viewYear}</p>
          <p className="mt-[1px] text-[10px] font-normal leading-[normal] text-muted">Select a month</p>
        </div>
        <button
          type="button"
          aria-label="Next year"
          disabled={viewYear >= MAX_YEAR}
          onClick={() => setViewYear((year) => year + 1)}
          className={YEAR_BUTTON}
        >
          <ChevronRightIcon className="size-[16px]" />
        </button>
      </div>

      <div role="group" aria-label={`Months of ${viewYear}`} className="mt-[14px] grid grid-cols-3 gap-[6px]">
        {MONTHS.map((name, index) => {
          const month = index + 1;
          const selected = period.year === viewYear && period.month === month;
          const isToday = today.year === viewYear && today.month === month;
          return (
            <button
              key={name}
              type="button"
              aria-pressed={selected}
              aria-current={isToday ? "date" : undefined}
              onClick={() => onPick({ year: viewYear, month })}
              className={`relative flex h-[40px] items-center justify-center rounded-[12px] text-[12px] font-semibold leading-[normal] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-netflow ${
                selected
                  ? "bg-netflow text-white shadow-[0_6px_14px_-6px_rgba(150,114,249,0.7)]"
                  : "text-ink hover:bg-netflow/10"
              }`}
            >
              {name}
              {isToday && !selected && (
                <i aria-hidden="true" className="absolute bottom-[5px] block size-[4px] rounded-full bg-netflow" />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-[14px] flex items-center justify-between gap-[8px] border-t border-ink/5 pt-[12px]">
        <p className="text-[10px] font-normal leading-[normal] text-muted">
          Showing <span className="font-semibold text-ink">{formatPeriod(period)}</span>
        </p>
        <button
          type="button"
          onClick={() => onPick(today)}
          className="rounded-full bg-netflow/10 px-[12px] py-[6px] text-[10px] font-semibold leading-[normal] text-netflow outline-none transition-colors hover:bg-netflow/20 focus-visible:ring-2 focus-visible:ring-netflow"
        >
          This month
        </button>
      </div>
    </div>
  );
}

interface DateMenuProps {
  period: Period;
  onSelect: (period: Period) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Header "Date Selector" (Home): pill + month/year popup. Picking a month updates PeriodContext. */
export default function DateMenu({ period, onSelect, open, onOpenChange }: DateMenuProps) {
  return (
    <HeaderPopover
      open={open}
      onOpenChange={onOpenChange}
      label={`Date selector, ${formatPeriod(period)}`}
      kind="dialog"
      panelLabel="Choose a month"
      panelClassName={PANEL}
      trigger={
        <>
          <span className={`ml-[6px] size-[32px] ${TRIGGER_ICON}`}>
            <CalendarIcon className="size-[16px]" />
          </span>
          <span className="ml-[10px] whitespace-nowrap text-[13px] font-semibold leading-[normal]">
            {formatPeriod(period)}
          </span>
          <ChevronDownIcon
            className={`ml-[10px] mr-[16px] size-[14px] text-muted transition-transform duration-200 motion-reduce:transition-none ${
              open ? "rotate-180" : ""
            }`}
          />
        </>
      }
    >
      {(close) => (
        <DatePanel
          period={period}
          onPick={(next) => {
            onSelect(next);
            close();
          }}
        />
      )}
    </HeaderPopover>
  );
}
