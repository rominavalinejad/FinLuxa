import { chevronDownIcon } from "../../assets";

interface SegmentedPillsProps<T extends string | number> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  /** "md" is used for the page-level time range, "sm" inside cards. */
  size?: "sm" | "md";
}

/** Radio group of pills: the selected one is dark navy (same look as the Spending Mix toggle). */
export function SegmentedPills<T extends string | number>({
  label,
  value,
  options,
  onChange,
  size = "sm",
}: SegmentedPillsProps<T>) {
  const sizing = size === "md" ? "h-[30px] px-[16px] text-[10px]" : "h-[24px] px-[12px] text-[8px]";
  return (
    <div role="radiogroup" aria-label={label} className="flex shrink-0 gap-[6px]">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={`rounded-full font-semibold leading-[normal] outline-none focus-visible:ring-2 focus-visible:ring-brand ${sizing} ${
              selected ? "bg-sidebar text-white" : "bg-muted/15 text-muted"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

interface MonthSelectProps {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

/** Small pill dropdown. Native <select> for now, like the other filters: the open state is not designed. */
export function MonthSelect({ label, value, options, onChange }: MonthSelectProps) {
  return (
    <div className="relative h-[24px] w-[96px] shrink-0 rounded-full bg-muted/15">
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="size-full cursor-pointer appearance-none rounded-full bg-transparent pl-[12px] pr-[28px] text-[8px] font-semibold leading-[normal] outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <img
        src={chevronDownIcon}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-[11px] top-1/2 h-[6px] w-[11px] -translate-y-1/2"
      />
    </div>
  );
}
