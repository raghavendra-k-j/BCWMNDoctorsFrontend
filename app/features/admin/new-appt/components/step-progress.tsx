import { Observer } from "mobx-react-lite";
import { Check } from "lucide-react";
import { cn } from "@/ui/utils/cn";

interface StepProgressProps {
    currentStep: number;
    steps: {
        number: number;
        title: string;
        description: string;
    }[];
}

export function StepProgress({ currentStep, steps }: StepProgressProps) {
    return (
        <div className="w-full py-2">
            <div className="flex items-center justify-center gap-2 max-w-4xl mx-auto px-4">
                {steps.map((step, index) => (
                    <div key={step.number} className="flex items-center gap-2">
                        {/* Step with Text */}
                        <div className="flex items-center gap-2">
                            {/* Step Circle */}
                            <div
                                className={cn(
                                    "w-6 h-6 rounded-full flex items-center justify-center border transition-all flex-shrink-0",
                                    currentStep > step.number
                                        ? "bg-success border-success text-on-success"
                                        : currentStep === step.number
                                        ? "bg-primary border-primary text-on-primary"
                                        : "bg-surface border-default text-tertiary"
                                )}
                            >
                                {currentStep > step.number ? (
                                    <Check className="w-3.5 h-3.5" />
                                ) : (
                                    <span className="text-[11px] font-semibold">{step.number}</span>
                                )}
                            </div>
                            
                            {/* Step Label */}
                            <div className="hidden sm:block">
                                <p
                                    className={cn(
                                        "text-[13px] font-medium whitespace-nowrap",
                                        currentStep >= step.number ? "text-strong" : "text-tertiary"
                                    )}
                                >
                                    {step.title}
                                </p>
                            </div>
                        </div>

                        {/* Connector Line */}
                        {index < steps.length - 1 && (
                            <div
                                className={cn(
                                    "h-0.5 w-12 transition-all flex-shrink-0",
                                    currentStep > step.number ? "bg-success" : "bg-border-default"
                                )}
                            />
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
