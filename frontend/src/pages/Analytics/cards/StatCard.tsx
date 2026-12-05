import type { ReactNode } from "react";

type Tone = "brand" | "expense" | "netflow" | "navy";

const SQUARES: Record<Tone, string> = {
  brand: "bg-brand",
  expense: "bg-expense",
  netflow: "bg-netflow",
  navy: "bg-sidebar",
};

interface StatCardProps {
  title: string;
  value: string;
  caption: string;
  tone: Tone;
  /** Glyph drawn in white on the coloured square. */
  icon: ReactNode;
}

/** Same layout as the Transactions summary cards (114px tall), without the comparison chip. */
export default function StatCard({ title, value, caption, tone, icon }: StatCardProps) {
  return (
    <section className="relative h-[114px] rounded-[20.746px] bg-white shadow-[2.9px_1.91px_6.78px_0_rgba(0,0,0,0.15)]">
      <span
        className={`absolute left-[19px] top-[16px] flex size-[27.571px] items-center justify-center rounded-[3.523px] text-white ${SQUARES[tone]}`}
      >
        {icon}
      </span>
      <h2 className="absolute left-[60px] top-[24px] whitespace-nowrap text-[10px] font-semibold leading-[normal]">
        {title}
      </h2>
      <p className="absolute inset-x-[19px] top-[56px] truncate text-[21px] font-semibold leading-[normal]">{value}</p>
      <p className="absolute inset-x-[19px] top-[91px] truncate text-[8px] font-normal leading-[normal] text-muted">
        {caption}
      </p>
    </section>
  );
}
