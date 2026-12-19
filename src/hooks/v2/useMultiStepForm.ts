import { useState } from "react";

export function useMultiStepForm<T extends object>(
  defaultValues: T,
  totalSteps: number,
) {
  const [values, setValues] = useState<T>(defaultValues);
  const [step, setStep] = useState(0);

  const updateField = <K extends keyof T>(key: K, value: T[K]) => {
    setValues((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const updateFields = (fields: Partial<T>) => {
    setValues((prev) => ({
      ...prev,
      ...fields,
    }));
  };

  const next = () => {
    setStep((prev) => Math.min(prev + 1, totalSteps - 1));
  };

  const back = () => {
    setStep((prev) => Math.max(prev - 1, 0));
  };

  const goTo = (index: number) => {
    if (index >= 0 && index < totalSteps) {
      setStep(index);
    }
  };

  const reset = () => {
    setValues(defaultValues);
    setStep(0);
  };

  return {
    values,
    setValues,
    updateField,
    updateFields,
    step,
    next,
    back,
    goTo,
    reset,
    isFirstStep: step === 0,
    isLastStep: step === totalSteps - 1,
  };
}
