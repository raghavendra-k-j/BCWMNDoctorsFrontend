import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";
import { CheckCircle2, Globe } from "lucide-react";

interface InternetCheckViewProps {
    meetingStore: any;
    onComplete: () => void;
    onBack: () => void;
}

export function InternetCheckView({
    meetingStore,
    onComplete,
    onBack
}: InternetCheckViewProps) {
    return (
        <div className="meeting-panel rounded-3xl p-8 w-full max-w-md mx-auto">
            {/* Progress Indicator */}
            <div className="flex items-center justify-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white font-semibold text-sm">
                    <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white font-semibold text-sm">
                    <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-black font-semibold text-sm">
                    3
                </div>
            </div>

            <div className="text-center mb-2">
                <h3 className="text-xl font-bold text-white">Connection Check</h3>
                <p className="text-sm text-white/60 mt-1">Step 3 of 3</p>
            </div>

            {/* Speed Test Area */}
            <div className="my-6">
                <Observer>
                    {() => {
                        const { isSpeedTestRunning, speedTestProgress, speedTestResult, speedTestError } = meetingStore.mediaStore;
                        const hasRun = speedTestResult || speedTestProgress;

                        return (
                            <div className="space-y-4">
                                {!hasRun && !speedTestError && (
                                    <div className="h-40 bg-black/40 rounded-2xl border border-white/10 flex items-center justify-center">
                                        <div className="text-center p-6">
                                            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-cyan-500/10 flex items-center justify-center">
                                                <Globe className="w-8 h-8 text-cyan-400" />
                                            </div>
                                            <h4 className="text-base font-semibold text-white mb-2">Test Your Connection</h4>
                                            <p className="text-sm text-white/60">Ensure optimal call quality</p>
                                        </div>
                                    </div>
                                )}

                                {(hasRun || speedTestError) && (
                                    <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                                        {!speedTestError && (
                                            <>
                                                <div className="grid grid-cols-2 gap-4 mb-4">
                                                    <div className="text-center">
                                                        <div className="text-xs text-white/40 mb-2">Download</div>
                                                        <div className="text-2xl font-bold text-white">
                                                            {speedTestResult?.downloadSpeedMbps.toFixed(1) ??
                                                                (speedTestProgress?.type === 'download' ? speedTestProgress.speedMbps.toFixed(1) : '0.0')}
                                                            <span className="text-sm text-white/40 ml-1 font-normal">Mbps</span>
                                                        </div>
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="text-xs text-white/40 mb-2">Upload</div>
                                                        <div className="text-2xl font-bold text-white">
                                                            {speedTestResult?.uploadSpeedMbps.toFixed(1) ??
                                                                (speedTestProgress?.type === 'upload' ? speedTestProgress.speedMbps.toFixed(1) : '0.0')}
                                                            <span className="text-sm text-white/40 ml-1 font-normal">Mbps</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {isSpeedTestRunning && speedTestProgress && (
                                                    <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden mb-3">
                                                        <div
                                                            className="h-full bg-cyan-500 transition-all duration-200"
                                                            style={{ width: `${speedTestProgress.progress}%` }}
                                                        />
                                                    </div>
                                                )}

                                                {speedTestResult && (
                                                    <div className="flex items-center gap-2 text-xs text-green-400 justify-center">
                                                        <CheckCircle2 className="w-4 h-4" />
                                                        <span className="font-medium">Connection is good for video calls</span>
                                                    </div>
                                                )}
                                            </>
                                        )}

                                        {speedTestError && (
                                            <div className="text-center">
                                                <div className="text-sm text-red-400 mb-3">{speedTestError}</div>
                                                <Button
                                                    onClick={() => meetingStore.mediaStore.startSpeedTest()}
                                                    size="sm"
                                                    className="bg-zinc-800 hover:bg-zinc-700 text-white border-none"
                                                >
                                                    Try Again
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {!isSpeedTestRunning && !speedTestResult && !speedTestError && (
                                    <Button
                                        onClick={() => meetingStore.mediaStore.startSpeedTest()}
                                        className="w-full py-6 text-base font-semibold bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl"
                                    >
                                        <Globe className="w-5 h-5 mr-2" />
                                        Run Speed Test
                                    </Button>
                                )}

                                {speedTestResult && (
                                    <div className="flex items-center gap-2 p-4 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400">
                                        <CheckCircle2 className="w-5 h-5 shrink-0" />
                                        <span className="text-sm font-medium">Connection test completed</span>
                                    </div>
                                )}
                            </div>
                        );
                    }}
                </Observer>
            </div>

            {/* Navigation */}
            <Observer>
                {() => {
                    const { speedTestResult } = meetingStore.mediaStore;
                    const canComplete = !!speedTestResult;

                    return (
                        <div className="flex gap-3">
                            <Button
                                onClick={onBack}
                                className="flex-1 py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl transition-colors"
                            >
                                Back
                            </Button>
                            <Button
                                onClick={onComplete}
                                disabled={!canComplete}
                                className={cn(
                                    "flex-1 py-3 font-semibold rounded-xl",
                                    canComplete
                                        ? "bg-[var(--color-primary-600)] text-white hover:bg-[var(--color-primary-500)] shadow-lg"
                                        : "bg-white/10 text-white/40 cursor-not-allowed"
                                )}
                            >
                                Complete & Join Meeting
                            </Button>
                        </div>
                    );
                }}
            </Observer>
        </div>
    );
}
