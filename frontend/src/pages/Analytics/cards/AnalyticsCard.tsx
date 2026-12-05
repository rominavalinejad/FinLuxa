import type { ReactNode } from "react";

type Tone = "brand" | "expense" | "netflow" | "muted";

const TONES: Record<Tone, string> = {
  brand: "bg-brand/15 text-brand",
  expense: "bg-expense/15 text-expense",
  netflow: "bg-netflow/15 text-netflow",
  muted: "bg-muted/20 text-ink",
};

interface AnalyticsCardProps {
  title: string;
  subtitle: string;
  icon: ReactNode;
  tone?: Tone;
  /** Right side of the header (toggle, month select). */
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** Same frame as the Spending Mix / Simulator cards: white, radius 20.75, icon square + title + subtitle. */
export default function AnalyticsCard({
  title,
  subtitle,
  icon,
  tone = "muted",
  action,
  className = "",
  children,
}: AnalyticsCardProps) {
  return (
    <section
      className={`flex flex-col rounded-[20.746px] bg-white px-[28px] pb-[24px] pt-[22px] shadow-[2.9px_1.91px_6.78px_0_rgba(0,0,0,0.15)] ${className}`}
    >
      <header className="flex items-start justify-between gap-[16px]">
        <div className="flex items-start gap-[12px]">
          <span
            className={`flex size-[27.571px] shrink-0 items-center justify-center rounded-[3.523px] ${TONES[tone]}`}
          >
            {icon}
          </span>
          <div>
            <h2 className="text-[15px] font-semibold leading-[normal]">{title}</h2>
            <p className="mt-[3px] text-[10px] font-normal leading-[normal] text-muted">{subtitle}</p>
          </div>
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}
