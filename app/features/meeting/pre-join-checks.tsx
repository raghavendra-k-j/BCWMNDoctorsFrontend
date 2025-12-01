import { Button } from "@/ui/components/button/button";
import { cn } from "@/ui/utils/cn";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Camera, Check, CheckCircle2, ChevronDown, Globe, Mic, RefreshCw, Wifi, X } from "lucide-react";
import { useState } from "react";
import { savePreJoinChecksCompleted } from "./pre-join-storage";

type Step = {
    id: number;
    title: string;
    description: string;
    icon: any;
};

const steps: Step[] = [
    { id: 1, title: "Microphone", description: "Check your audio input", icon: Mic },
    { id: 2, title: "Camera", description: "Check your video feed", icon: Camera },
    { id: 3, title: "Connection", description: "Test internet speed", icon: Wifi },
];

interface PreJoinChecksProps {
    onComplete?: () => void;
    onSkip?: () => void;
}

export const PreJoinChecks = ({ onComplete, onSkip }: PreJoinChecksProps) => {
    const [currentStep, setCurrentStep] = useState(1);
    const [micPermission, setMicPermission] = useState<'prompt' | 'granted' | 'denied'>('prompt');
    const [cameraPermission, setCameraPermission] = useState<'prompt' | 'granted' | 'denied'>('prompt');
    const [isRecording, setIsRecording] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [speedTestStatus, setSpeedTestStatus] = useState<'idle' | 'running' | 'completed'>('idle');

    const nextStep = () => {
        if (currentStep < steps.length) {
            setCurrentStep(c => c + 1);
        }
    };

    const prevStep = () => {
        if (currentStep > 1) {
            setCurrentStep(c => c - 1);
        }
    };

    const handleComplete = () => {
        // Save to localStorage that checks are completed
        savePreJoinChecksCompleted(
            micPermission === 'granted',
            cameraPermission === 'granted',
            speedTestStatus === 'completed'
        );

        // Call the completion callback
        onComplete?.();
    };

    const handleSkip = () => {
        onSkip?.();
    };

    const CurrentStepIcon = steps[currentStep - 1].icon;

    return (
        <div className="fixed inset-0 meeting-root flex items-center justify-center p-4">
            <div className="w-full max-w-4xl h-full md:h-[600px] bg-[var(--meeting-panel-bg)]/50 rounded-3xl border border-white/10 flex flex-col md:flex-row overflow-hidden shadow-2xl backdrop-blur-xl">

                {/* Skip Button - Top Right */}
                {onSkip && (
                    <button
                        onClick={handleSkip}
                        className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 hover:text-white transition-all"
                        title="Skip checks"
                    >
                        <X className="w-5 h-5" />
                    </button>
                )}

                {/* Sidebar / Stepper */}
                <div className="w-full md:w-64 bg-[var(--meeting-panel-bg)]/80 border-b md:border-b-0 md:border-r border-white/5 p-4 md:p-6 flex flex-col justify-between shrink-0">
                    <div>
                        {/* Mobile Header - Compact */}
                        <div className="md:hidden mb-4">
                            <div className="flex items-center justify-between mb-3">
                                <h2 className="text-base font-bold text-white">System Check</h2>
                                <span className="text-xs font-medium text-white/60">
                                    {currentStep}/{steps.length}
                                </span>
                            </div>

                            {/* Mobile Progress Bar */}
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    {CurrentStepIcon && <CurrentStepIcon className="w-4 h-4 text-white/80 shrink-0" />}
                                    <span className="text-sm font-medium text-white">
                                        {steps[currentStep - 1].title}
                                    </span>
                                </div>
                                <div className="flex gap-1">
                                    {steps.map((step) => (
                                        <div
                                            key={step.id}
                                            className={cn(
                                                "h-1 flex-1 rounded-full transition-all duration-300",
                                                step.id < currentStep ? "bg-green-500" :
                                                    step.id === currentStep ? "bg-white" :
                                                        "bg-white/20"
                                            )}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Desktop Header */}
                        <div className="hidden md:block mb-8">
                            <h2 className="text-lg font-bold text-white mb-1">System Check</h2>
                            <p className="text-xs text-white/60">Ensure everything is ready before you join.</p>
                        </div>

                        {/* Desktop Stepper - Full Steps */}
                        <div className="hidden md:flex flex-col gap-2">
                            {steps.map((step) => {
                                const isActive = step.id === currentStep;
                                const isCompleted = step.id < currentStep;
                                const StepIcon = step.icon;

                                return (
                                    <div
                                        key={step.id}
                                        className={cn(
                                            "flex items-center gap-3 p-3 rounded-xl transition-all duration-300",
                                            isActive ? "bg-white/10 text-white" : "text-white/40",
                                            isCompleted && "text-green-400"
                                        )}
                                    >
                                        <div className={cn(
                                            "w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium border transition-all shrink-0",
                                            isActive ? "border-white/20 bg-white/10" : "border-transparent bg-white/5",
                                            isCompleted && "bg-green-500/10 border-green-500/20 text-green-400"
                                        )}>
                                            {isCompleted ? <Check className="w-4 h-4" /> : StepIcon && <StepIcon className="w-4 h-4" />}
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-sm font-medium">{step.title}</span>
                                            <span className="text-[10px] opacity-60">{step.description}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="text-xs text-white/30 hidden md:block">
                        v2.4.0-beta
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col relative min-h-0">
                    <div className="flex-1 p-4 md:p-8 overflow-y-auto meeting-scrollbar">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentStep}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                                className="h-full flex flex-col"
                            >
                                {currentStep === 1 && (
                                    <MicCheckStep
                                        permission={micPermission}
                                        setPermission={setMicPermission}
                                        isRecording={isRecording}
                                        setIsRecording={setIsRecording}
                                        isPlaying={isPlaying}
                                        setIsPlaying={setIsPlaying}
                                    />
                                )}
                                {currentStep === 2 && (
                                    <CameraCheckStep
                                        permission={cameraPermission}
                                        setPermission={setCameraPermission}
                                    />
                                )}
                                {currentStep === 3 && (
                                    <ConnectionCheckStep
                                        status={speedTestStatus}
                                        setStatus={setSpeedTestStatus}
                                    />
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    {/* Footer Actions */}
                    <div className="p-4 md:p-6 border-t border-white/5 flex items-center justify-between bg-[var(--meeting-panel-bg)]/50 shrink-0">
                        <Button
                            variant="ghost"
                            onClick={prevStep}
                            disabled={currentStep === 1}
                            className="text-white/60 hover:text-white"
                        >
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back
                        </Button>

                        <div className="flex gap-2">
                            {currentStep < steps.length ? (
                                <Button onClick={nextStep} className="bg-white text-black hover:bg-zinc-200">
                                    Next Step
                                    <ArrowRight className="w-4 h-4 ml-2" />
                                </Button>
                            ) : (
                                <Button
                                    onClick={handleComplete}
                                    className="bg-green-500 hover:bg-green-600 text-white"
                                >
                                    Join Meeting
                                    <ArrowRight className="w-4 h-4 ml-2" />
                                </Button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- Sub-Components for Steps ---

const MicCheckStep = ({ permission, setPermission, isRecording, setIsRecording, isPlaying, setIsPlaying }: any) => {
    return (
        <div className="flex flex-col h-full justify-center max-w-lg mx-auto w-full">
            <div className="text-center mb-6 md:mb-8">
                <div className="w-12 h-12 md:w-16 md:h-16 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-400 ring-1 ring-blue-500/20">
                    <Mic className="w-6 h-6 md:w-8 md:h-8" />
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-white mb-2">Check Microphone</h3>
                <p className="text-sm md:text-base text-white/60">We need to check if your microphone is working properly.</p>
            </div>

            {permission === 'prompt' && (
                <div className="bg-white/5 rounded-2xl p-6 border border-white/5 text-center">
                    <p className="text-sm text-white/60 mb-4">Please allow microphone access to continue.</p>
                    <Button onClick={() => setPermission('granted')} className="w-full bg-blue-600 hover:bg-blue-700">
                        Allow Microphone Access
                    </Button>
                </div>
            )}

            {permission === 'granted' && (
                <div className="space-y-4 md:space-y-6">
                    {/* Audio Visualizer Mock */}
                    <div className="h-20 md:h-24 bg-black/20 rounded-2xl border border-white/5 flex items-center justify-center gap-1 px-4 md:px-8">
                        {[...Array(20)].map((_, i) => (
                            <motion.div
                                key={i}
                                className="w-1 md:w-1.5 bg-blue-500 rounded-full"
                                animate={{ height: [10, Math.random() * 40 + 10, 10] }}
                                transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.05 }}
                            />
                        ))}
                    </div>

                    <div className="grid grid-cols-2 gap-3 md:gap-4">
                        <Button
                            variant="outline"
                            className={cn("h-11 md:h-12 border-white/10 hover:bg-white/5 text-sm", isRecording && "border-red-500/50 text-red-400")}
                            onClick={() => setIsRecording(!isRecording)}
                        >
                            {isRecording ? (
                                <>
                                    <div className="w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse" />
                                    Stop
                                </>
                            ) : (
                                "Record Test"
                            )}
                        </Button>
                        <Button
                            variant="outline"
                            className="h-11 md:h-12 border-white/10 hover:bg-white/5 text-sm"
                            disabled={isRecording || isPlaying}
                            onClick={() => {
                                setIsPlaying(true);
                                setTimeout(() => setIsPlaying(false), 3000);
                            }}
                        >
                            {isPlaying ? "Playing..." : "Play Back"}
                        </Button>
                    </div>

                    <div className="flex items-center justify-between text-xs text-white/40 px-2">
                        <span className="truncate">Default - Microphone</span>
                        <span className="flex items-center text-green-400 whitespace-nowrap ml-2"><CheckCircle2 className="w-3 h-3 mr-1" /> Working</span>
                    </div>
                </div>
            )}
        </div>
    );
};

const CameraCheckStep = ({ permission, setPermission }: any) => {
    return (
        <div className="flex flex-col h-full justify-center max-w-lg mx-auto w-full">
            <div className="text-center mb-6 md:mb-8">
                <div className="w-12 h-12 md:w-16 md:h-16 bg-purple-500/10 rounded-full flex items-center justify-center mx-auto mb-4 text-purple-400 ring-1 ring-purple-500/20">
                    <Camera className="w-6 h-6 md:w-8 md:h-8" />
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-white mb-2">Check Camera</h3>
                <p className="text-sm md:text-base text-white/60">Ensure you look good and the lighting is perfect.</p>
            </div>

            {permission === 'prompt' && (
                <div className="bg-white/5 rounded-2xl p-6 border border-white/5 text-center">
                    <p className="text-sm text-white/60 mb-4">Please allow camera access to continue.</p>
                    <Button onClick={() => setPermission('granted')} className="w-full bg-purple-600 hover:bg-purple-700">
                        Allow Camera Access
                    </Button>
                </div>
            )}

            {permission === 'granted' && (
                <div className="space-y-4">
                    {/* Camera Preview Mock */}
                    <div className="aspect-video bg-black/40 rounded-2xl border border-white/10 relative overflow-hidden group">
                        <img
                            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000&auto=format&fit=crop"
                            alt="Camera Preview"
                            className="w-full h-full object-cover opacity-80"
                        />
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button size="icon" variant="ghost" className="rounded-full w-10 h-10 bg-white/10 backdrop-blur-md border-white/10 hover:bg-white/20 text-white">
                                <RefreshCw className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>

                    <div className="relative">
                        <Button variant="outline" className="w-full justify-between border-white/10 hover:bg-white/5 text-white/80 text-sm">
                            FaceTime HD Camera
                            <ChevronDown className="w-4 h-4 opacity-50" />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};

const ConnectionCheckStep = ({ status, setStatus }: any) => {
    return (
        <div className="flex flex-col h-full justify-center max-w-lg mx-auto w-full">
            <div className="text-center mb-6 md:mb-8">
                <div className="w-12 h-12 md:w-16 md:h-16 bg-cyan-500/10 rounded-full flex items-center justify-center mx-auto mb-4 text-cyan-400 ring-1 ring-cyan-500/20">
                    <Globe className="w-6 h-6 md:w-8 md:h-8" />
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-white mb-2">Check Connection</h3>
                <p className="text-sm md:text-base text-white/60">Testing your internet speed for optimal quality.</p>
            </div>

            <div className="bg-white/5 rounded-3xl p-6 md:p-8 border border-white/5">
                {status === 'idle' && (
                    <div className="text-center py-6 md:py-8">
                        <Button
                            size="lg"
                            className="bg-cyan-600 hover:bg-cyan-700 text-white px-8"
                            onClick={() => {
                                setStatus('running');
                                setTimeout(() => setStatus('completed'), 3000);
                            }}
                        >
                            Run Speed Test
                        </Button>
                    </div>
                )}

                {status === 'running' && (
                    <div className="py-6 md:py-8 text-center">
                        <div className="inline-block relative w-20 h-20 md:w-24 md:h-24 mb-6">
                            <svg className="w-full h-full transform -rotate-90">
                                <circle cx="40" cy="40" r="32" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-white/10 md:hidden" />
                                <circle cx="40" cy="40" r="32" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-cyan-500 animate-[dash_1.5s_ease-in-out_infinite] md:hidden" strokeDasharray="201" strokeDashoffset="80" />
                                <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-white/10 hidden md:block" />
                                <circle cx="48" cy="48" r="40" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-cyan-500 animate-[dash_1.5s_ease-in-out_infinite] hidden md:block" strokeDasharray="251.2" strokeDashoffset="100" />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center text-lg md:text-xl font-bold text-white">
                                ...
                            </div>
                        </div>
                        <p className="text-sm md:text-base text-white/60 animate-pulse">Testing download speed...</p>
                    </div>
                )}

                {status === 'completed' && (
                    <div className="space-y-4 md:space-y-6">
                        <div className="grid grid-cols-2 gap-3 md:gap-4">
                            <div className="bg-black/20 p-3 md:p-4 rounded-2xl border border-white/5 text-center">
                                <span className="text-[10px] md:text-xs text-white/40 uppercase tracking-wider">Download</span>
                                <div className="text-xl md:text-2xl font-bold text-white mt-1">124.5 <span className="text-xs md:text-sm font-normal text-white/40">Mbps</span></div>
                            </div>
                            <div className="bg-black/20 p-3 md:p-4 rounded-2xl border border-white/5 text-center">
                                <span className="text-[10px] md:text-xs text-white/40 uppercase tracking-wider">Upload</span>
                                <div className="text-xl md:text-2xl font-bold text-white mt-1">45.2 <span className="text-xs md:text-sm font-normal text-white/40">Mbps</span></div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 p-3 md:p-4 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400 text-xs md:text-sm">
                            <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5 shrink-0" />
                            <span>Your connection is excellent for video calls.</span>
                        </div>

                        <Button
                            variant="ghost"
                            size="sm"
                            className="w-full text-white/40 hover:text-white text-sm"
                            onClick={() => setStatus('running')}
                        >
                            Test Again
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
};
