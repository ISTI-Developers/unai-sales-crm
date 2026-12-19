import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FormNavigationProps {
    step: number;
    totalSteps: number;
    isFirstStep: boolean;
    isLastStep: boolean;
    onBack: () => void;
    isSubmitting?: boolean;
    submitLabel?: string;
}

function FormNavigation({
    step,
    totalSteps,
    isFirstStep,
    isLastStep,
    onBack,
    isSubmitting = false,
    submitLabel = "Submit Request"
}: FormNavigationProps) {
    return (
        <div className="container-layout shrink-0 border border-opacity-10 border-t-2 border-t-white border-b-2 border-b-white shadow-md bg-white/10 backdrop-blur-sm p-4 sticky bottom-4 rounded-xl">
            <div className="flex items-center justify-between gap-4">
                <Button
                    type="button"
                    variant="outline"
                    onClick={onBack}
                    disabled={isFirstStep || isSubmitting}
                >
                    <ArrowLeft />
                    Back
                </Button>

                <span className="text-xs text-muted-foreground">
                    Step {step + 1} of {totalSteps}
                </span>

                <Button
                    type="submit"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="animate-spin" />
                            Submitting...
                        </>
                    ) : isLastStep ? (
                        <>
                            {submitLabel}
                            <Check />
                        </>
                    ) : (
                        <>
                            Continue
                            <ArrowRight />
                        </>
                    )}
                </Button>
            </div>
        </div>
    );
}

export default FormNavigation;