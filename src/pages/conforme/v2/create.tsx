import { useInsertRequest, useSingleRequest } from "@/hooks/useRequests";
import { useAuth } from "@/providers/auth.provider"
import { useNavigate, useSearchParams } from "react-router-dom";
import { defaultValues, steps } from "./defaults";
import { useMultiStepForm } from "@/hooks/v2/useMultiStepForm";
import { ChevronLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Stepper from "./stepper";
import ClientStep from "./steps.client";
import FormNavigation from "./navigation";
import SiteStep from "./steps.sites";

function Create() {
    const { user } = useAuth();
    const [params] = useSearchParams();
    const navigate = useNavigate();

    const { data, isLoading } = useSingleRequest(params.get("no") ?? undefined);
    const { mutate: createRequest, isPending } = useInsertRequest()

    const {
        values,
        updateFields,
        step,
        next,
        back,
        isFirstStep,
        isLastStep,
    } = useMultiStepForm(defaultValues, steps.length);

    const activeStep = steps[step];

    const handleSubmit = () => {
        console.log("Eyyy")
        // // if (mutation.isPending) return;

        // // Validate current step
        // const error = activeStep.validate?.(values);

        // if (error) {
        //     toast.error(error);
        //     return;
        // }

        // if (!isLastStep) {
        //     next();
        //     return;
        // }

        // // Validate all steps before final submission
        // for (const [index, item] of steps.entries()) {
        //     const error = item.validate?.(values);

        //     if (error) {
        //         toast.error(error);
        //         goTo(index);
        //         return;
        //     }
        // }

    };

    return (
        <div className="flex flex-col gap-4 p-4">
            {isPending && <div className='fixed top-0 left-0 flex items-center justify-center z-[999] bg-black/10 backdrop-blur-sm w-full h-full'>
                <div className='flex flex-col items-center justify-center animate-pulse'>
                    <Loader2 className='animate-spin' size={32} />
                    Submitting your request. Please wait...
                </div>
            </div>}
            <header className='flex items-center gap-2'>
                <Button variant="link" type="button" onClick={() => {
                    navigate(-1)
                }}>
                    <ChevronLeft /> Back
                </Button>
                <span>|</span>
                <p className='font-semibold pl-2'>
                    Conforme Request
                </p>
            </header>
            <form className="container-parent min-h-0 flex-1 mx-auto shrink-0 flex flex-col gap-4" onSubmit={(e) => {
                e.preventDefault();
                // Proceed to the next step
                if (!isLastStep) {
                    next();
                    return;
                }
                handleSubmit()
            }}>
                <header className="shrink-0 container-layout py-2">
                    <Stepper currentStep={step} steps={steps} />
                </header>
                <main className="min-h-0 flex-1 overflow-y-auto">
                    {activeStep.id === "client" && (
                        <ClientStep
                            values={values}
                            onChange={updateFields}
                        />
                    )}
                    {activeStep.id === "campaign" && (
                        <SiteStep
                            values={values}
                            onChange={updateFields}
                        />
                    )}
                </main>
                <FormNavigation
                    step={step}
                    totalSteps={steps.length}
                    isFirstStep={isFirstStep}
                    isLastStep={isLastStep}
                    onBack={back}
                    isSubmitting={isPending}
                />
            </form>
        </div>
    )
}

export default Create