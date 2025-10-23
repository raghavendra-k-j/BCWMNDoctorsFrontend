import { Check } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useCreateAppointmentStore } from "../create/context";
import { cn } from "@/ui/utils/cn";

type StepProps = {
    label: string;
    isCompleted: boolean;
    isCurrent: boolean;
    index: number;
    isLast: boolean;
};

function Step({ label, isCompleted, isCurrent, index, isLast }: StepProps) {
    return (
        <div className="flex items-center gap-1.5">
            <div
                className={cn(
                    "size-6 rounded-full flex items-center justify-center text-sm font-semibold transition-colors",
                    isCompleted && "bg-success text-white",
                    isCurrent && "bg-primary text-white",
                    !isCompleted && !isCurrent && "bg-neutral-200 text-neutral-600"
                )}
            >
                {isCompleted ? (
                    <Check className="size-3" strokeWidth={4} />
                ) : (
                    <span>{index + 1}</span>
                )}
            </div>

            <span
                className={cn(
                    "text-sm font-medium whitespace-nowrap",
                    (isCompleted || isCurrent) && "text-strong",
                    !isCompleted && !isCurrent && "text-secondary"
                )}
            >
                {label}
            </span>

            {!isLast && <div className="w-2 h-px bg-neutral-300 mx-1" />}
        </div>
    );
}

export function CreateAppointmentStepper() {
    const store = useCreateAppointmentStore();
    return (
        <Observer>
            {() => (
                <div className="flex items-center gap-1">
                    {store.steps.map((step, index) => {
                        const isCompleted = store.isStepCompleted(index);
                        const isCurrent = store.isStepCurrent(index);
                        const isLast = index === store.steps.length - 1;
                        return (
                            <Step
                                key={step.id}
                                label={step.label}
                                isCompleted={isCompleted}
                                isCurrent={isCurrent}
                                index={index}
                                isLast={isLast}
                            />
                        );
                    })}
                </div>
            )}
        </Observer>
    );
}