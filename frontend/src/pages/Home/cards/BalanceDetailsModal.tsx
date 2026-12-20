import { Link } from "react-router-dom";
import Modal from "../../../components/Modal";
import { usePeriod } from "../../../context/PeriodContext";
import { formatPeriod } from "../../../lib/date";
import { formatAmount } from "../../../lib/format";
import type { BalanceSummary } from "../../../types/home";

interface BalanceDetailsModalProps {
  data: BalanceSummary;
  onClose: () => void;
}

const signed = (value: number) => `${value >= 0 ? "+" : "-"}${formatAmount(Math.abs(value))}`;

/** Opened by the arrow on the Current Balance card: how the balance got from its starting point to today. */
export default function BalanceDetailsModal({ data, onClose }: BalanceDetailsModalProps) {
  const { period } = usePeriod();
  const positive = data.netFlow >= 0;

  return (
    <Modal title="Balance details" subtitle={`How your balance moved in ${formatPeriod(period)}.`} onClose={onClose}>
      <dl className="rounded-[12px] bg-page px-[16px] py-[6px] text-[11px] leading-[normal]">
        <div className="flex h-[36px] items-center justify-between">
          <dt className="text-muted">Starting balance</dt>
          <dd className="font-semibold">{formatAmount(data.startingBalance)}</dd>
        </div>
        <div className="flex h-[36px] items-center justify-between border-t border-ink/5">
          <dt className="text-muted">Net flow this month</dt>
          <dd className={`font-semibold ${positive ? "text-brand" : "text-expense"}`}>{signed(data.netFlow)}</dd>
        </div>
        <div className="flex h-[40px] items-center justify-between border-t border-ink/10">
          <dt className="font-semibold">Current balance</dt>
          <dd className="text-[13px] font-black">{formatAmount(data.currentBalance)}</dd>
        </div>
      </dl>

      <h3 className="mt-[18px] text-[10px] font-semibold leading-[normal]">Balance by week</h3>
      <ul className="mt-[8px] flex flex-col">
        {data.trend.map((point, index) => {
          const delta = index === 0 ? null : point.balance - data.trend[index - 1].balance;
          return (
            <li
              key={point.label}
              className="flex h-[32px] items-center justify-between border-b border-ink/5 text-[10px] leading-[normal] last:border-b-0"
            >
              <span className="w-[36px] text-muted">{point.label}</span>
              <span className="flex-1 font-semibold">{formatAmount(point.balance)}</span>
              {delta !== null && (
                <span
                  className={`rounded-full px-[8px] py-[2px] text-[9px] font-semibold ${
                    delta >= 0 ? "bg-brand/15 text-brand" : "bg-expense/15 text-expense"
                  }`}
                >
                  {signed(delta)}
                </span>
              )}
            </li>
          );
        })}
      </ul>

      <Link
        to="/transactions"
        onClick={onClose}
        className="mt-[18px] flex h-[34px] items-center justify-center rounded-[7px] bg-sidebar text-[10px] font-semibold leading-[normal] text-white outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        View transactions
      </Link>
    </Modal>
  );
}
