import { Button } from "@/ui/components/button";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface StepFooterProps {
    currentStep: number;
    totalSteps: number;
    onNext: () => void;
    onPrevious: () => void;
    onCancel?: () => void;
    canProceed: boolean;
    nextLabel?: string;
    previousLabel?: string;
    isLastStep?: boolean;
}

export function StepFooter({
    currentStep,
    totalSteps,
    onNext,
    onPrevious,
    onCancel,
    canProceed,
    nextLabel,
    previousLabel,
    isLastStep = false,
}: StepFooterProps) {
    return (
        <div className="sticky bottom-0 left-0 right-0 bg-surface border-t border-default shadow-lg">
            <div className="px-6 py-3">
                <div className="flex items-center justify-between">
                    {/* Left Side - Cancel Button */}
                    <div className="flex items-center gap-4">
                        {onCancel && currentStep === 1 && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onCancel}
                                size="sm"
                            >
                                Cancel
                            </Button>
                        )}
                    </div>

                    {/* Right Side - Navigation Buttons */}
                    <div className="flex items-center gap-2">
                        {currentStep > 1 && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onPrevious}
                                size="sm"
                            >
                                <ArrowLeft className="w-4 h-4 mr-1.5" />
                                {previousLabel || "Previous"}
                            </Button>
                        )}
                        <Button
                            type="button"
                            onClick={onNext}
                            disabled={!canProceed}
                            size="sm"
                        >
                            {nextLabel || (isLastStep ? "Confirm" : "Next")}
                            {!isLastStep && <ArrowRight className="w-4 h-4 ml-1.5" />}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
