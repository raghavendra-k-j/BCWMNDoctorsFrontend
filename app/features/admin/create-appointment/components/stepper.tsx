import { useAdminNewAppointmentStore } from "../context";
import { Check } from "lucide-react";
import { Observer } from "mobx-react-lite";

export function Stepper() {
    const store = useAdminNewAppointmentStore();

    return (
        <Observer>
            {() => (
                <div className="flex items-center gap-1">
                    {store.steps.map((step, index) => {
                        const isCompleted = store.isStepCompleted(index);
                        const isCurrent = store.isStepCurrent(index);

                        return (
                            <div key={step.id} className="flex items-center gap-1.5">
                                <div
                                    className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${
                                        isCompleted
                                            ? "bg-success text-white"
                                            : isCurrent
                                            ? "bg-primary text-white"
                                            : "bg-neutral-200 text-neutral-500"
                                    }`}
                                >
                                    {isCompleted ? (
                                        <Check className="w-2.5 h-2.5" />
                                    ) : (
                                        <span>{index + 1}</span>
                                    )}
                                </div>

                                <span
                                    className={`text-xs font-medium whitespace-nowrap ${
                                        isCompleted || isCurrent
                                            ? "text-strong"
                                            : "text-secondary"
                                    }`}
                                >
                                    {step.label}
                                </span>

                                {index < store.steps.length - 1 && (
                                    <div className="w-2 h-px bg-neutral-300 mx-1" />
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </Observer>
    );
}
