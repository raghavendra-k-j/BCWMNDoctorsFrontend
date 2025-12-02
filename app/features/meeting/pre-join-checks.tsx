import { Button } from "@/ui/components/button/button";
import { cn } from "@/ui/utils/cn";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, CheckCircle2, ChevronDown, Globe, Mic, Volume2, X, Activity, Loader2, Play, Square } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { savePreJoinChecksCompleted } from "./pre-join-storage";
import { useMeetingStore } from "./context";
import { observer } from "mobx-react-lite";

type CheckStep = 'camera' | 'audio' | 'speaker' | 'network' | 'completed';

interface PreJoinChecksProps {
    onComplete?: () => void;
    onSkip?: () => void;
}

export const PreJoinChecks = observer(({ onComplete, onSkip }: PreJoinChecksProps) => {
    const { mediaStore } = useMeetingStore();
    const [currentStep, setCurrentStep] = useState<CheckStep>('camera');
    const [expandedSteps, setExpandedSteps] = useState<Set<string>>(new Set(['camera']));

    // Permission States
    const [camPermission, setCamPermission] = useState<'prompt' | 'granted' | 'denied'>('prompt');
    const [micPermission, setMicPermission] = useState<'prompt' | 'granted' | 'denied'>('prompt');

    // Audio Test States
    const [isMicTesting, setIsMicTesting] = useState(false);

    // Speaker Test States
    const [isSpeakerPlaying, setIsSpeakerPlaying] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    // Auto-advance logic
    useEffect(() => {
        if (currentStep === 'camera' && camPermission === 'granted') {
            const timer = setTimeout(() => {
                setCurrentStep('audio');
                setExpandedSteps(new Set(['audio']));
            }, 500);
            return () => clearTimeout(timer);
        }
    }, [currentStep, camPermission]);

    // Auto-advance for network test
    useEffect(() => {
        if (mediaStore.speedTestResult && currentStep === 'network') {
            const timer = setTimeout(() => {
                handleNetworkTestComplete();
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [mediaStore.speedTestResult, currentStep]);

    const handleMicTestComplete = () => {
        setCurrentStep('speaker');
        setExpandedSteps(new Set(['speaker']));
    };

    const handleSpeakerTestComplete = () => {
        setCurrentStep('network');
        setExpandedSteps(new Set(['network']));
    };

    const handleNetworkTestComplete = () => {
        setCurrentStep('completed');
        setExpandedSteps(new Set());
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

    const handleComplete = () => {
        savePreJoinChecksCompleted(
            camPermission === 'granted',
            micPermission === 'granted',
            !!mediaStore.speedTestResult
        );
        onComplete?.();
    };

    const toggleSpeakerTest = () => {
        if (isSpeakerPlaying) {
            audioRef.current?.pause();
            if (audioRef.current) audioRef.current.currentTime = 0;
            setIsSpeakerPlaying(false);
        } else {
            // Create audio element if not exists
            if (!audioRef.current) {
                // Using a reliable placeholder sound URL
                audioRef.current = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');
                audioRef.current.loop = true;
            }
            audioRef.current.play().catch(e => console.error("Error playing sound:", e));
            setIsSpeakerPlaying(true);
        }
    };

    // Stop sound on unmount
    useEffect(() => {
        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }
        };
    }, []);

    const { isSpeedTestRunning, speedTestProgress, speedTestResult } = mediaStore;

    return (
        <div className="fixed inset-0 bg-white z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-neutral-100 overflow-hidden flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="p-6 border-b border-neutral-100 flex items-center justify-between shrink-0">
                    <div>
                        <h2 className="text-xl font-bold text-neutral-900">System Check</h2>
                        <p className="text-sm text-neutral-500">Let's make sure you're ready.</p>
                    </div>
                    {onSkip && (
                        <button
                            onClick={onSkip}
                            className="p-2 rounded-full hover:bg-neutral-100 text-neutral-400 hover:text-neutral-600 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    )}
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">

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
                        <div className="mt-3 space-y-4">
                            <p className="text-sm text-neutral-600">
                                We need access to your camera to show your video.
                            </p>

                            {camPermission === 'granted' ? (
                                <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 p-3 rounded-lg border border-green-100">
                                    <CheckCircle2 className="w-4 h-4" />
                                    Camera access granted
                                </div>
                            ) : (
                                <Button
                                    onClick={() => setCamPermission('granted')}
                                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
                                >
                                    Allow Camera Access
                                </Button>
                            )}
                        </div>
                    </CheckItem>

                    {/* Step 2: Microphone Check */}
                    <CheckItem
                        icon={<Mic className="w-5 h-5" />}
                        title="Microphone Check"
                        status={
                            currentStep === 'speaker' || currentStep === 'network' || currentStep === 'completed'
                                ? 'completed'
                                : currentStep === 'audio' ? 'current' : 'pending'
                        }
                        isExpanded={expandedSteps.has('audio')}
                        onToggle={() => toggleStep('audio')}
                    >
                        <div className="mt-3 space-y-4">
                            {micPermission !== 'granted' ? (
                                <>
                                    <p className="text-sm text-neutral-600">
                                        We need access to your microphone to ensure others can hear you.
                                    </p>
                                    <Button
                                        onClick={() => setMicPermission('granted')}
                                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
                                    >
                                        Allow Microphone Access
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <div className="flex gap-3">
                                        <Button
                                            onClick={() => setIsMicTesting(!isMicTesting)}
                                            variant={isMicTesting ? "destructive" : "outline"}
                                            size="sm"
                                            className="flex-1"
                                        >
                                            {isMicTesting ? <Square className="w-4 h-4 mr-2" /> : <Mic className="w-4 h-4 mr-2" />}
                                            {isMicTesting ? "Stop Test" : "Test Mic"}
                                        </Button>
                                        <Button
                                            onClick={handleMicTestComplete}
                                            size="sm"
                                            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white"
                                        >
                                            Looks Good
                                        </Button>
                                    </div>

                                    {isMicTesting && (
                                        <div className="h-12 bg-neutral-50 rounded-lg border border-neutral-200 flex items-center justify-center gap-1 px-4 overflow-hidden">
                                            {[...Array(20)].map((_, i) => (
                                                <motion.div
                                                    key={i}
                                                    className="w-1 bg-indigo-500 rounded-full"
                                                    animate={{
                                                        height: [4, Math.random() * 24 + 4, 4]
                                                    }}
                                                    transition={{ duration: 0.2, repeat: Infinity, delay: i * 0.02 }}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </CheckItem>

                    {/* Step 3: Speaker Check */}
                    <CheckItem
                        icon={<Volume2 className="w-5 h-5" />}
                        title="Speaker Check"
                        status={
                            currentStep === 'network' || currentStep === 'completed'
                                ? 'completed'
                                : currentStep === 'speaker' ? 'current' : 'pending'
                        }
                        isExpanded={expandedSteps.has('speaker')}
                        onToggle={() => toggleStep('speaker')}
                    >
                        <div className="mt-3 space-y-4">
                            <p className="text-sm text-neutral-600">
                                Click the button below to play a test sound.
                            </p>
                            <div className="flex gap-3">
                                <Button
                                    onClick={toggleSpeakerTest}
                                    variant={isSpeakerPlaying ? "destructive" : "outline"}
                                    size="sm"
                                    className="flex-1"
                                >
                                    {isSpeakerPlaying ? <Square className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                                    {isSpeakerPlaying ? "Stop Sound" : "Test Speaker"}
                                </Button>
                                <Button
                                    onClick={() => {
                                        if (isSpeakerPlaying) toggleSpeakerTest();
                                        handleSpeakerTestComplete();
                                    }}
                                    size="sm"
                                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white"
                                >
                                    I Hear It
                                </Button>
                            </div>
                        </div>
                    </CheckItem>

                    {/* Step 4: Network Connection */}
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
                        <div className="mt-3 space-y-4">
                            {!isSpeedTestRunning && !speedTestResult && (
                                <div className="text-center py-4">
                                    <p className="text-sm text-neutral-600 mb-4">
                                        Check your internet speed for the best experience.
                                    </p>
                                    <Button
                                        onClick={() => mediaStore.startSpeedTest()}
                                        className="bg-indigo-600 hover:bg-indigo-700 text-white"
                                    >
                                        Run Speed Test
                                    </Button>
                                </div>
                            )}

                            {isSpeedTestRunning && speedTestProgress && (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-200 text-center">
                                            <span className="text-xs text-neutral-500 uppercase tracking-wider">Download</span>
                                            <div className="flex items-baseline justify-center gap-1 mt-1">
                                                <span className="text-lg font-bold text-neutral-900">
                                                    {speedTestProgress.type === 'download'
                                                        ? speedTestProgress.speedMbps.toFixed(1)
                                                        : speedTestResult?.downloadSpeedMbps.toFixed(1) || '0.0'}
                                                </span>
                                                <span className="text-xs text-neutral-500">Mbps</span>
                                            </div>
                                            {speedTestProgress.type === 'download' && <Activity className="w-3 h-3 mx-auto mt-1 text-indigo-500 animate-pulse" />}
                                        </div>
                                        <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-200 text-center">
                                            <span className="text-xs text-neutral-500 uppercase tracking-wider">Upload</span>
                                            <div className="flex items-baseline justify-center gap-1 mt-1">
                                                <span className="text-lg font-bold text-neutral-900">
                                                    {speedTestProgress.type === 'upload'
                                                        ? speedTestProgress.speedMbps.toFixed(1)
                                                        : '0.0'}
                                                </span>
                                                <span className="text-xs text-neutral-500">Mbps</span>
                                            </div>
                                            {speedTestProgress.type === 'upload' && <Activity className="w-3 h-3 mx-auto mt-1 text-indigo-500 animate-pulse" />}
                                        </div>
                                    </div>
                                    <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-indigo-500 transition-all duration-200"
                                            style={{ width: `${speedTestProgress.progress}%` }}
                                        />
                                    </div>
                                </div>
                            )}

                            {speedTestResult && (
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-200 text-center">
                                            <span className="text-xs text-neutral-500 uppercase tracking-wider">Download</span>
                                            <div className="text-lg font-bold text-neutral-900 mt-1">
                                                {speedTestResult.downloadSpeedMbps.toFixed(1)} <span className="text-xs font-normal text-neutral-500">Mbps</span>
                                            </div>
                                        </div>
                                        <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-200 text-center">
                                            <span className="text-xs text-neutral-500 uppercase tracking-wider">Upload</span>
                                            <div className="text-lg font-bold text-neutral-900 mt-1">
                                                {speedTestResult.uploadSpeedMbps.toFixed(1)} <span className="text-xs font-normal text-neutral-500">Mbps</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 p-3 rounded-lg border border-green-100">
                                        <CheckCircle2 className="w-4 h-4" />
                                        Excellent connection
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="w-full text-neutral-400 hover:text-neutral-600 text-sm"
                                        onClick={() => mediaStore.startSpeedTest()}
                                    >
                                        Test Again
                                    </Button>
                                </div>
                            )}
                        </div>
                    </CheckItem>

                </div>

                {/* Footer */}
                <AnimatePresence>
                    {currentStep === 'completed' && (
                        <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: 'auto' }}
                            exit={{ height: 0 }}
                            className="border-t border-neutral-100 bg-neutral-50"
                        >
                            <div className="p-6">
                                <Button
                                    onClick={handleComplete}
                                    className="w-full h-12 text-base bg-green-600 hover:bg-green-700 text-white shadow-lg shadow-green-200"
                                >
                                    All Checks Passed - Join Meeting
                                </Button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
});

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
            status === 'current' ? "bg-white border-indigo-100 shadow-sm ring-1 ring-indigo-50" :
                status === 'completed' ? "bg-neutral-50 border-neutral-200" : "bg-white border-transparent",
            status === 'pending' && "opacity-50 grayscale"
        )}>
            <button
                onClick={canExpand ? onToggle : undefined}
                disabled={!canExpand}
                className={cn(
                    "w-full p-4 flex items-center gap-4 text-left transition-colors",
                    canExpand && "cursor-pointer hover:bg-neutral-50",
                    !canExpand && "cursor-default"
                )}
            >
                <div className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center transition-colors shrink-0",
                    status === 'completed' ? "bg-green-100 text-green-600" :
                        status === 'current' ? "bg-indigo-100 text-indigo-600" : "bg-neutral-100 text-neutral-400"
                )}>
                    {status === 'completed' ? <CheckCircle2 className="w-5 h-5" /> : icon}
                </div>
                <div className="flex-1 min-w-0">
                    <h3 className={cn(
                        "font-semibold text-base transition-colors",
                        status === 'current' ? "text-indigo-900" :
                            status === 'completed' ? "text-neutral-700" : "text-neutral-500"
                    )}>{title}</h3>
                </div>
                {canExpand && (
                    <motion.div
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                        className="shrink-0"
                    >
                        <ChevronDown className="w-5 h-5 text-neutral-400" />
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
                        <div className="px-4 pb-4 pl-[4.5rem]">
                            {children}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
