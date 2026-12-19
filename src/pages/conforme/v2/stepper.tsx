import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Step {
    id: string;
    title: string;
    description?: string;
}

interface StepperProps {
    steps: readonly Step[];
    currentStep: number;
    onStepChange?: (step: number) => void;
    className?: string;
}

function Stepper({
    steps,
    currentStep,
    onStepChange,
    className,
}: StepperProps) {
    return (
        <nav
            aria-label="Form progress"
            className={cn("w-full", className)}
        >
            <ol className="flex items-start">
                {steps.map((step, index) => {
                    const isCompleted = index < currentStep;
                    const isActive = index === currentStep;
                    const isLast = index === steps.length - 1;

                    return (
                        <li
                            key={step.id}
                            aria-current={isActive ? "step" : undefined}
                            className="relative flex flex-1 flex-col items-center gap-3"
                        >
                            {/* Connector */}
                            {!isLast && (
                                <div
                                    className={cn(
                                        "absolute left-1/2 top-5 h-0.5 w-full",
                                        "transition-colors duration-300",
                                        isCompleted
                                            ? "bg-main-100"
                                            : "bg-zinc-100"
                                    )}
                                />
                            )}

                            {/* Step indicator */}
                            <button
                                type="button"
                                disabled={!isCompleted || !onStepChange}
                                onClick={() => onStepChange?.(index)}
                                aria-label={`Step ${index + 1}: ${step.title}`}
                                className={cn(
                                    "relative z-10 flex size-10 shrink-0",
                                    "items-center justify-center rounded-full",
                                    "border-2 text-sm font-semibold",
                                    "transition-all duration-300",

                                    isCompleted &&
                                    "border-main-100 bg-main-100 text-white",

                                    isActive &&
                                    "border-main-100 bg-main-100 text-white ring-4 ring-main-100/15",

                                    !isCompleted &&
                                    !isActive &&
                                    "border-zinc-100 bg-white text-zinc-400",

                                    isCompleted &&
                                    onStepChange &&
                                    "cursor-pointer hover:opacity-80"
                                )}
                            >
                                {isCompleted ? (
                                    <Check className="size-5" />
                                ) : (
                                    index + 1
                                )}
                            </button>

                            {/* Step information */}
                            <div className="flex flex-col items-center gap-1 px-2 text-center">
                                <span
                                    className={cn(
                                        "text-xs font-medium sm:text-sm",
                                        isActive
                                            ? "text-main-100"
                                            : isCompleted
                                                ? "text-black"
                                                : "text-zinc-400"
                                    )}
                                >
                                    {step.title}
                                </span>

                                {step.description && (
                                    <span className="hidden text-xs text-zinc-400 md:block">
                                        {step.description}
                                    </span>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}

export default Stepper;