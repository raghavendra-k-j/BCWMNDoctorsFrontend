import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { motion } from "framer-motion";
import { CheckCircle2, Mic } from "lucide-react";

interface MicrophoneCheckViewProps {
    permission: 'prompt' | 'granted' | 'denied';
    onGrantPermission: () => void;
    isRecording: boolean;
    onToggleRecording: () => void;
    isPlaying: boolean;
    onPlayback: () => void;
    onNext: () => void;
    onBack: () => void;
}

export function MicrophoneCheckView({
    permission,
    onGrantPermission,
    isRecording,
    onToggleRecording,
    isPlaying,
    onPlayback,
    onNext,
    onBack
}: MicrophoneCheckViewProps) {
    const canProceed = permission === 'granted';

    return (
        <div className="meeting-panel rounded-3xl p-8 w-full max-w-md mx-auto">
            {/* Progress Indicator */}
            <div className="flex items-center justify-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white font-semibold text-sm">
                    <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-black font-semibold text-sm">
                    2
                </div>
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white/40 font-semibold text-sm">
                    3
                </div>
            </div>

            <div className="text-center mb-2">
                <h3 className="text-xl font-bold text-white">Microphone Check</h3>
                <p className="text-sm text-white/60 mt-1">Step 2 of 3</p>
            </div>

            {/* Audio Visualizer Area */}
            <div className="my-6">
                {permission === 'prompt' && (
                    <div className="h-40 bg-black/40 rounded-2xl border border-white/10 flex items-center justify-center">
                        <div className="text-center p-6">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-500/10 flex items-center justify-center">
                                <Mic className="w-8 h-8 text-blue-400" />
                            </div>
                            <h4 className="text-base font-semibold text-white mb-2">Microphone Access Required</h4>
                            <p className="text-sm text-white/60">We need access to your microphone</p>
                        </div>
                    </div>
                )}

                {permission === 'granted' && (
                    <div className="space-y-4">
                        {/* Audio Visualizer */}
                        <div className="h-28 bg-black/20 rounded-2xl border border-white/5 flex items-center justify-center gap-1 px-6">
                            {[...Array(20)].map((_, i) => (
                                <motion.div
                                    key={i}
                                    className="w-1.5 bg-blue-500 rounded-full"
                                    animate={{ height: [10, Math.random() * 50 + 15, 10] }}
                                    transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.05 }}
                                />
                            ))}
                        </div>

                        {/* Test Controls */}
                        <div className="grid grid-cols-2 gap-3">
                            <Button
                                onClick={onToggleRecording}
                                className={cn(
                                    "bg-zinc-800 hover:bg-zinc-700 text-white border-none",
                                    isRecording && "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                                )}
                            >
                                {isRecording ? (
                                    <>
                                        <div className="w-2 h-2 bg-red-500 rounded-full mr-2 animate-pulse" />
                                        Stop
                                    </>
                                ) : (
                                    "Record"
                                )}
                            </Button>
                            <Button
                                onClick={onPlayback}
                                disabled={isRecording || isPlaying}
                                className="bg-zinc-800 hover:bg-zinc-700 text-white border-none disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isPlaying ? "Playing..." : "Playback"}
                            </Button>
                        </div>

                        <div className="flex items-center justify-between text-xs text-white/40 px-2">
                            <span className="truncate">Default Microphone</span>
                            <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0 ml-2" />
                        </div>
                    </div>
                )}

                {permission === 'denied' && (
                    <div className="h-40 bg-black/40 rounded-2xl border border-red-500/20 flex items-center justify-center">
                        <div className="text-center text-red-400">
                            <Mic className="w-12 h-12 mx-auto mb-2" />
                            <p className="text-sm">Microphone access denied</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-4">
                {permission === 'prompt' && (
                    <Button
                        onClick={onGrantPermission}
                        className="w-full py-6 text-base font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-xl"
                    >
                        <Mic className="w-5 h-5 mr-2" />
                        Allow Microphone Access
                    </Button>
                )}

                {permission === 'granted' && (
                    <div className="flex items-center gap-2 p-4 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400">
                        <CheckCircle2 className="w-5 h-5 shrink-0" />
                        <span className="text-sm font-medium">Microphone is working properly</span>
                    </div>
                )}

                {/* Navigation */}
                <div className="flex gap-3">
                    <Button
                        onClick={onBack}
                        className="flex-1 py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl transition-colors"
                    >
                        Back
                    </Button>
                    <Button
                        onClick={onNext}
                        disabled={!canProceed}
                        className={cn(
                            "flex-1 py-3 font-semibold rounded-xl",
                            canProceed
                                ? "bg-white text-black hover:bg-white/90"
                                : "bg-white/10 text-white/40 cursor-not-allowed"
                        )}
                    >
                        Next
                    </Button>
                </div>
            </div>
        </div>
    );
}
