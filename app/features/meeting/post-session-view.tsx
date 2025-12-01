import { cn } from "@/ui/utils/cn";
import { CheckCircle, ChevronLeft, ChevronRight, Home } from "lucide-react";
import { useState } from "react";

type QuestionType = 'rating' | 'text';

interface QuestionOption {
    value: string;
    label: string;
}

interface Question {
    id: string;
    type: QuestionType;
    label: string;
    options?: QuestionOption[];
    placeholder?: string;
    required?: boolean;
}

const RATING_OPTIONS: QuestionOption[] = [
    { value: "excellent", label: "Excellent" },
    { value: "good", label: "Good" },
    { value: "fair", label: "Fair" },
    { value: "poor", label: "Poor" },
];

const QUESTIONS: Question[] = [
    {
        id: 'videoQuality',
        type: 'rating',
        label: 'How was the video & audio quality?',
        options: RATING_OPTIONS,
        required: true,
    },
    {
        id: 'doctorInteraction',
        type: 'rating',
        label: 'How was your interaction with the doctor?',
        options: RATING_OPTIONS,
        required: true,
    },
    {
        id: 'comments',
        type: 'text',
        label: 'Any additional comments?',
        placeholder: 'Share your feedback... (Optional)',
        required: false,
    },
];

interface RatingQuestionProps {
    question: Question;
    value: string | null;
    onChange: (value: string) => void;
}

function RatingQuestion({ question, value, onChange }: RatingQuestionProps) {
    return (
        <div className="w-full space-y-4">
            <label className="block text-lg font-medium text-white">
                {question.label}
            </label>
            <div className="grid grid-cols-1 gap-2">
                {question.options?.map((option) => (
                    <button
                        key={option.value}
                        onClick={() => onChange(option.value)}
                        className={cn(
                            "w-full rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 border cursor-pointer",
                            value === option.value
                                ? "bg-[var(--color-primary-600)] border-[var(--color-primary-500)] text-white shadow-lg scale-[1.02]"
                                : "bg-white/5 border-white/5 text-white/60 hover:bg-white/10 hover:border-white/10 hover:text-white"
                        )}
                    >
                        {option.label}
                    </button>
                ))}
            </div>
        </div>
    );
}

interface TextQuestionProps {
    question: Question;
    value: string;
    onChange: (value: string) => void;
}

function TextQuestion({ question, value, onChange }: TextQuestionProps) {
    return (
        <div className="w-full space-y-4">
            <label className="block text-lg font-medium text-white">
                {question.label}
            </label>
            <textarea
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={question.placeholder}
                className="w-full resize-none rounded-xl bg-black/20 p-4 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-[var(--color-primary-500)]/50 transition-all border border-white/5 focus:border-[var(--color-primary-500)]/50"
                rows={4}
            />
        </div>
    );
}

export function PostSessionView() {
    const [currentStep, setCurrentStep] = useState(0);
    const [answers, setAnswers] = useState<Record<string, any>>({});

    const currentQuestion = QUESTIONS[currentStep];
    const isLastStep = currentStep === QUESTIONS.length - 1;

    const handleAnswer = (value: any) => {
        setAnswers(prev => ({ ...prev, [currentQuestion.id]: value }));

        if (currentQuestion.type === 'rating') {
            setTimeout(() => {
                if (!isLastStep) {
                    setCurrentStep(prev => prev + 1);
                }
            }, 250);
        }
    };

    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep(prev => prev - 1);
        }
    };

    const handleNext = () => {
        if (!isLastStep) {
            setCurrentStep(prev => prev + 1);
        }
    };

    const handleSubmit = () => {
        console.log("Submitting feedback:", answers);
        window.close();
    };

    const currentAnswer = answers[currentQuestion.id];
    const isStepComplete = currentQuestion.required ? !!currentAnswer : true;

    const showNextButton = !isLastStep && (!!currentAnswer || !currentQuestion.required);

    return (
        <div className="meeting-root flex h-full flex-1 w-full flex-col items-center overflow-y-auto p-4">
            <div className="flex w-full max-w-md flex-col items-center gap-8 py-8 text-center my-auto">

                <div className="flex flex-col items-center gap-6">
                    <div className="relative">
                        <div className="relative flex size-16 items-center justify-center rounded-full bg-gradient-to-b from-white/10 to-white/5 ring-1 ring-white/10">
                            <CheckCircle className="size-8 text-green-400 drop-shadow-sm" />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <h2 className="text-2xl font-bold tracking-tight text-white">Meeting Ended</h2>
                        <p className="text-sm font-medium text-white/50">
                            Step {currentStep + 1} of {QUESTIONS.length}: {currentQuestion.type === 'rating' ? 'Feedback' : 'Final Comments'}
                        </p>
                    </div>
                </div>

                <div className="w-full min-h-[280px] flex flex-col justify-center items-center gap-8 rounded-2xl bg-white/5 p-6 ring-1 ring-white/10 transition-all duration-300">
                    <div key={currentQuestion.id} className="w-full animate-in fade-in slide-in-from-right-4 duration-300">
                        {currentQuestion.type === 'rating' && (
                            <RatingQuestion
                                question={currentQuestion}
                                value={currentAnswer || null}
                                onChange={handleAnswer}
                            />
                        )}
                        {currentQuestion.type === 'text' && (
                            <TextQuestion
                                question={currentQuestion}
                                value={currentAnswer || ""}
                                onChange={handleAnswer}
                            />
                        )}
                    </div>
                </div>

                <div className={cn(
                    "flex w-full gap-3",
                    isLastStep ? "flex-col-reverse sm:flex-row" : "flex-row"
                )}>
                    {currentStep > 0 && (
                        <button
                            onClick={handleBack}
                            className="group flex flex-1 items-center justify-center gap-2 rounded-xl bg-white/5 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-white/10 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                        >
                            <ChevronLeft className="size-4" />
                            Back
                        </button>
                    )}

                    {showNextButton && (
                        <button
                            onClick={handleNext}
                            className="group flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary-600)] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[var(--color-primary-900)]/20 transition-all hover:bg-[var(--color-primary-500)] hover:shadow-[var(--color-primary-900)]/40 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                        >
                            Next
                            <ChevronRight className="size-4" />
                        </button>
                    )}

                    {isLastStep && (
                        <button
                            onClick={handleSubmit}
                            disabled={!isStepComplete}
                            className={cn(
                                "group flex flex-1 items-center justify-center gap-2.5 rounded-xl bg-[var(--color-primary-600)] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[var(--color-primary-900)]/20 transition-all cursor-pointer",
                                !isStepComplete
                                    ? "opacity-50 cursor-not-allowed grayscale"
                                    : "hover:bg-[var(--color-primary-500)] hover:shadow-[var(--color-primary-900)]/40 hover:scale-[1.02] active:scale-[0.98]"
                            )}
                        >
                            <Home className="size-4" />
                            Submit Feedback
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
