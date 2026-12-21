import { useCompare } from "../context/CompareContext";
import { COMPARE_OPTIONS, compareLabel } from "../lib/compare";
import { CheckIcon } from "../pages/AiInsights/icons";
import HeaderPopover from "./HeaderPopover";
import { ChevronDownIcon, TrendingUpIcon } from "./headerIcons";
import { PANEL, TRIGGER_ICON } from "./headerStyles";

interface CompareMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Header "Compare" control (Transactions): chooses what the three summary cards are compared against. */
export default function CompareMenu({ open, onOpenChange }: CompareMenuProps) {
  const { mode, setMode } = useCompare();
  const label = `Compare to ${compareLabel(mode)}`;

  return (
    <HeaderPopover
      open={open}
      onOpenChange={onOpenChange}
      label={label}
      kind="menu"
      panelLabel="Compare summary cards to"
      panelClassName={PANEL}
      trigger={
        <>
          <span className={`ml-[6px] size-[32px] ${TRIGGER_ICON}`}>
            <TrendingUpIcon className="size-[16px]" />
          </span>
          <span className="ml-[10px] whitespace-nowrap text-[13px] font-semibold leading-[normal]">{label}</span>
          <ChevronDownIcon
            className={`ml-[10px] mr-[16px] size-[14px] text-muted transition-transform duration-200 motion-reduce:transition-none ${
              open ? "rotate-180" : ""
            }`}
          />
        </>
      }
    >
      {(close) => (
        <div className="w-[300px] p-[8px]">
          <p className="px-[10px] pb-[6px] pt-[6px] text-[10px] font-semibold leading-[normal] text-muted">
            Compare the summary cards to
          </p>
          <div className="flex flex-col gap-[2px]">
            {COMPARE_OPTIONS.map((option) => {
              const selected = option.value === mode;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="menuitem"
                  aria-current={selected ? "true" : undefined}
                  onClick={() => {
                    setMode(option.value);
                    close();
                  }}
                  className={`flex w-full items-start gap-[10px] rounded-[12px] px-[10px] py-[10px] text-left outline-none transition-colors hover:bg-netflow/10 focus-visible:bg-netflow/10 ${
                    selected ? "bg-netflow/10" : ""
                  }`}
                >
                  <span
                    className={`mt-[1px] flex size-[18px] shrink-0 items-center justify-center rounded-full ${
                      selected ? "bg-netflow text-white" : "bg-ink/5 text-transparent"
                    }`}
                  >
                    <CheckIcon className="size-[11px]" strokeWidth={3} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[12px] font-semibold leading-[normal]">{option.label}</span>
                    <span className="mt-[2px] block text-[10px] font-normal leading-[1.5] text-muted">
                      {option.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </HeaderPopover>
  );
}
