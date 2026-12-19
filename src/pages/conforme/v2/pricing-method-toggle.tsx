import { cn } from "@/lib/utils";

type PricingMethod = "spots" | "budget";

interface PricingMethodToggleProps {
    value: PricingMethod;
    onChange: (value: PricingMethod) => void;
}

function PricingMethodToggle({
    value,
    onChange,
}: PricingMethodToggleProps) {
    return (
        <div className="relative isolate grid w-fit grid-cols-2 bg-sky-100 p-1 rounded-full">

            {/* Animated active indicator */}
            <div
                className={cn(
                    "pointer-events-none absolute inset-y-1 left-1",
                    "w-[calc(50%-4px)] rounded-full bg-white shadow-sm",
                    "transition-transform duration-200 ease-in-out",
                    "motion-reduce:transition-none",
                    value === "budget"
                        ? "translate-x-full"
                        : "translate-x-0"
                )}
            />

            {/* Toggle options */}
            {([
                { value: "spots", label: "By daily spots" },
                { value: "budget", label: "By contract budget" },
            ] as const).map((option) => (
                <button
                    key={option.value}
                    type="button"
                    aria-pressed={value === option.value}
                    onClick={() => onChange(option.value)}
                    className={cn(
                        "relative z-10 whitespace-nowrap rounded-full",
                        "px-4 py-2 text-xs font-medium",
                        "transition-colors duration-200",
                        value === option.value
                            ? "text-zinc-900"
                            : "text-zinc-500 hover:text-zinc-700"
                    )}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}

export default PricingMethodToggle;