import { useEffect, useState } from "react";
import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { CheckCircle2, Mic, Globe, Camera, Loader2, Square, Activity } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useMeetingStore } from "../context";
import { Observer } from "mobx-react-lite";

interface PreSessionCheckPanelProps {
    onComplete: () => void;
    onPermissionChange: (type: 'camera' | 'mic', status: 'granted' | 'denied') => void;
}

type CheckStep = 'camera' | 'audio' | 'network' | 'completed';

export function PreSessionCheckPanel({
    onComplete,
    onPermissionChange
}: PreSessionCheckPanelProps) {
    const meetingStore = useMeetingStore();
    const [currentStep, setCurrentStep] = useState<CheckStep>('camera');

    // Permission States
    const [camPermission, setCamPermission] = useState<'prompt' | 'granted' | 'denied'>('prompt');
    const [micPermission, setMicPermission] = useState<'prompt' | 'granted' | 'denied'>('prompt');

    // Audio Test States
    const [isRecording, setIsRecording] = useState(false);

    // Accordion state
    const [expandedSteps, setExpandedSteps] = useState<Set<string>>(new Set(['camera']));

    // Auto-advance logic
    useEffect(() => {
        if (currentStep === 'camera' && camPermission === 'granted') {
            setTimeout(() => {
                setCurrentStep('audio');
                setExpandedSteps(new Set(['audio']));
            }, 1000);
        }
    }, [currentStep, camPermission]);

    const handleAudioTestComplete = () => {
        setCurrentStep('network');
        setExpandedSteps(new Set(['network']));
        meetingStore.mediaStore.startSpeedTest();
    };

    const toggleStep = (step: string) => {
        const newExpanded = new Set(expandedSteps);
        if (newExpanded.has(step)) {
            newExpanded.delete(step);
        } else {
            newExpanded.add(step);
        }
        setExpandedSteps(newExpanded);
    };

    return (
        <div className="w-full max-w-md mx-auto lg:mx-0 lg:max-w-none">
            <div className="mb-6">
                <h2 className="text-2xl lg:text-3xl font-bold text-white mb-1">System Check</h2>
                <p className="text-sm text-white/60">Let's make sure everything is ready for your meeting.</p>
            </div>

            <div className="space-y-3">
                {/* Step 1: Camera Permission */}
                <CheckItem
                    icon={<Camera className="w-5 h-5" />}
                    title="Camera Access"
                    status={
                        camPermission === 'granted'
                            ? 'completed'
                            : currentStep === 'camera' ? 'current' : 'pending'
                    }
                    isExpanded={expandedSteps.has('camera')}
                    onToggle={() => toggleStep('camera')}
                >
                    <div className="mt-3">
                        <p className="text-sm text-white/60 mb-3">
                            We need access to your camera to show your video.
                        </p>
                        {camPermission !== 'granted' && (
                            <Button
                                onClick={() => {
                                    setCamPermission('granted');
                                    onPermissionChange('camera', 'granted');
                                }}
                                className="w-full bg-white text-black hover:bg-white/90"
                            >
                                Allow Camera Access
                            </Button>
                        )}
                    </div>
                </CheckItem>

                {/* Step 2: Microphone Test */}
                <CheckItem
                    icon={<Mic className="w-5 h-5" />}
                    title="Microphone Check"
                    status={
                        currentStep === 'network' || currentStep === 'completed'
                            ? 'completed'
                            : currentStep === 'audio' ? 'current' : 'pending'
                    }
                    isExpanded={expandedSteps.has('audio')}
                    onToggle={() => toggleStep('audio')}
                >
                    <div className="mt-3 space-y-3">
                        {/* Microphone Permission */}
                        {micPermission !== 'granted' ? (
                            <div>
                                <p className="text-sm text-white/60 mb-3">
                                    We need access to your microphone to ensure others can hear you.
                                </p>
                                <Button
                                    onClick={() => {
                                        setMicPermission('granted');
                                        onPermissionChange('mic', 'granted');
                                    }}
                                    className="w-full bg-white text-black hover:bg-white/90"
                                >
                                    Allow Microphone Access
                                </Button>
                            </div>
                        ) : (
                            <>
                                {/*Audio Visualizer */}
                                <div className="h-10 bg-white/5 rounded-lg flex items-center justify-center gap-1 px-4 overflow-hidden">
                                    {[...Array(20)].map((_, i) => (
                                        <motion.div
                                            key={i}
                                            className="w-1 bg-primary-500 rounded-full"
                                            animate={{
                                                height: expandedSteps.has('audio')
                                                    ? [4, Math.random() * 20 + 4, 4]
                                                    : 4
                                            }}
                                            transition={{ duration: 0.2, repeat: Infinity, delay: i * 0.02 }}
                                        />
                                    ))}
                                </div>

                                <div className="flex gap-2">
                                    <Button
                                        onClick={() => {
                                            if (isRecording) {
                                                setIsRecording(false);
                                            } else {
                                                setIsRecording(true);
                                                setTimeout(() => setIsRecording(false), 3000);
                                            }
                                        }}
                                        variant={isRecording ? "destructive" : "outline"}
                                        size="sm"
                                        className="flex-1"
                                    >
                                        {isRecording ? <Square className="w-4 h-4 mr-2" /> : <Mic className="w-4 h-4 mr-2" />}
                                        {isRecording ? "Stop" : "Test Mic"}
                                    </Button>
                                    <Button
                                        onClick={handleAudioTestComplete}
                                        size="sm"
                                        className="flex-1 bg-white text-black hover:bg-white/90"
                                    >
                                        Looks Good
                                    </Button>
                                </div>
                            </>
                        )}
                    </div>
                </CheckItem>

                {/* Step 3: Network Test */}
                <Observer>
                    {() => {
                        const { isSpeedTestRunning, speedTestProgress, speedTestResult } = meetingStore.mediaStore;
                        const isCompleted = !!speedTestResult;

                        // Auto-advance to completed state if network test is done
                        useEffect(() => {
                            if (isCompleted && currentStep === 'network') {
                                setTimeout(() => {
                                    setCurrentStep('completed');
                                    setExpandedSteps(new Set());
                                }, 1500);
                            }
                        }, [isCompleted]);

                        return (
                            <CheckItem
                                icon={<Globe className="w-5 h-5" />}
                                title="Network Connection"
                                status={
                                    currentStep === 'completed'
                                        ? 'completed'
                                        : currentStep === 'network' ? 'current' : 'pending'
                                }
                                isExpanded={expandedSteps.has('network')}
                                onToggle={() => toggleStep('network')}
                            >
                                <div className="mt-3">
                                    {isSpeedTestRunning && speedTestProgress ? (
                                        <div className="space-y-3">
                                            {/* Live Speed Meter */}
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="text-center">
                                                    <div className="text-xs text-white/60 mb-1">Download</div>
                                                    <div className="flex items-baseline justify-center gap-1">
                                                        <span className="text-2xl font-bold text-primary-400">
                                                            {speedTestProgress.type === 'download'
                                                                ? speedTestProgress.speedMbps.toFixed(1)
                                                                : speedTestResult?.downloadSpeedMbps.toFixed(1) || '0.0'}
                                                        </span>
                                                        <span className="text-xs text-white/40">Mbps</span>
                                                    </div>
                                                    {speedTestProgress.type === 'download' && (
                                                        <Activity className="w-3 h-3 mx-auto mt-1 text-primary-400 animate-pulse" />
                                                    )}
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-xs text-white/60 mb-1">Upload</div>
                                                    <div className="flex items-baseline justify-center gap-1">
                                                        <span className="text-2xl font-bold text-primary-400">
                                                            {speedTestProgress.type === 'upload'
                                                                ? speedTestProgress.speedMbps.toFixed(1)
                                                                : '0.0'}
                                                        </span>
                                                        <span className="text-xs text-white/40">Mbps</span>
                                                    </div>
                                                    {speedTestProgress.type === 'upload' && (
                                                        <Activity className="w-3 h-3 mx-auto mt-1 text-primary-400 animate-pulse" />
                                                    )}
                                                </div>
                                            </div>
                                            {/* Progress Bar */}
                                            <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-primary-500 transition-all duration-200"
                                                    style={{ width: `${speedTestProgress.progress}%` }}
                                                />
                                            </div>
                                        </div>
                                    ) : speedTestResult ? (
                                        <div className="space-y-2">
                                            <div className="flex justify-between text-sm">
                                                <span className="text-white/60">Download</span>
                                                <span className="text-green-400 font-medium">{speedTestResult.downloadSpeedMbps.toFixed(1)} Mbps</span>
                                            </div>
                                            <div className="flex justify-between text-sm">
                                                <span className="text-white/60">Upload</span>
                                                <span className="text-green-400 font-medium">{speedTestResult.uploadSpeedMbps.toFixed(1)} Mbps</span>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-3 text-white/60">
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            <span className="text-sm">Waiting to start...</span>
                                        </div>
                                    )}
                                </div>
                            </CheckItem>
                        );
                    }}
                </Observer>
            </div>

            {/* Final Action */}
            <AnimatePresence>
                {currentStep === 'completed' && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-6 pt-6 border-t border-white/10"
                    >
                        <div className="flex items-center gap-3 mb-4 text-green-400 bg-green-500/10 p-3 rounded-xl border border-green-500/20">
                            <CheckCircle2 className="w-5 h-5" />
                            <span className="text-sm font-medium">All systems operational</span>
                        </div>
                        <Button
                            onClick={onComplete}
                            className="w-full py-5 text-base font-semibold bg-primary-600 hover:bg-primary-500 text-white rounded-xl shadow-lg shadow-primary-500/20"
                        >
                            Continue
                        </Button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

function CheckItem({
    icon,
    title,
    status,
    children,
    isExpanded,
    onToggle
}: {
    icon: React.ReactNode;
    title: string;
    status: 'pending' | 'current' | 'completed';
    children: React.ReactNode;
    isExpanded: boolean;
    onToggle: () => void;
}) {
    const canExpand = status === 'completed' || status === 'current';

    return (
        <div className={cn(
            "rounded-xl border transition-all duration-300 overflow-hidden",
            status === 'current' ? "bg-white/5 border-white/10" :
                status === 'completed' ? "bg-white/[0.02] border-white/5" : "bg-transparent border-transparent",
            status === 'pending' && "opacity-40"
        )}>
            <button
                onClick={canExpand ? onToggle : undefined}
                disabled={!canExpand}
                className={cn(
                    "w-full p-3 flex items-center gap-3 text-left transition-colors",
                    canExpand && "cursor-pointer hover:bg-white/[0.02]",
                    !canExpand && "cursor-default"
                )}
            >
                <div className={cn(
                    "w-9 h-9 rounded-full flex items-center justify-center transition-colors shrink-0",
                    status === 'completed' ? "bg-green-500 text-white" :
                        status === 'current' ? "bg-primary-500 text-white" : "bg-white/10 text-white/40"
                )}>
                    {status === 'completed' ? <CheckCircle2 className="w-4 h-4" /> : icon}
                </div>
                <div className="flex-1 min-w-0">
                    <h3 className={cn(
                        "font-medium text-sm transition-colors truncate",
                        status === 'current' ? "text-white" :
                            status === 'completed' ? "text-white/80" : "text-white/60"
                    )}>{title}</h3>
                </div>
                {canExpand && (
                    <motion.div
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                        className="shrink-0"
                    >
                        <svg className="w-4 h-4 text-white/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </motion.div>
                )}
            </button>
            <AnimatePresence>
                {isExpanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        <div className="px-3 pb-3 pl-[3.75rem]">
                            {children}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
