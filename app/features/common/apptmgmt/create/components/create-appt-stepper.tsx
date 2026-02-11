import { cn } from "@/ui/utils/cn";
import { Check } from "lucide-react";

export interface StepItem {
    id: string;
    label: string;
}

export interface CreateApptStepperProps {
    steps: StepItem[];
    currentStepIndex: number;
    completedStepIndices: Set<number>;
}

function Step({ label, isCompleted, isCurrent, index, isLast }: {
    label: string;
    isCompleted: boolean;
    isCurrent: boolean;
    index: number;
    isLast: boolean;
}) {
    return (
        <div className="flex items-center gap-1.5">
            <div
                className={cn(
                    "size-6 rounded-full flex items-center justify-center text-sm font-semibold transition-colors",
                    isCompleted && "bg-success text-on-success",
                    isCurrent && "bg-primary text-on-primary",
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

export function CreateApptStepper({ steps, currentStepIndex, completedStepIndices }: CreateApptStepperProps) {
    return (
        <div className="flex items-center gap-1">
            {steps.map((step, index) => {
                const isCompleted = completedStepIndices.has(index);
                const isCurrent = index === currentStepIndex;
                const isLast = index === steps.length - 1;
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
    );
}
