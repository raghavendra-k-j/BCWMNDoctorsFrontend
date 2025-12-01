import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { Camera, CheckCircle2 } from "lucide-react";

interface CameraCheckViewProps {
    permission: 'prompt' | 'granted' | 'denied';
    onGrantPermission: () => void;
    onNext: () => void;
    onBack: () => void;
}

export function CameraCheckView({
    permission,
    onGrantPermission,
    onNext,
    onBack
}: CameraCheckViewProps) {
    const canProceed = permission === 'granted';

    return (
        <div className="meeting-panel rounded-3xl p-8 w-full max-w-md mx-auto">
            {/* Progress Indicator */}
            <div className="flex items-center justify-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-black font-semibold text-sm">
                    1
                </div>
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white/40 font-semibold text-sm">
                    2
                </div>
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white/40 font-semibold text-sm">
                    3
                </div>
            </div>

            <div className="text-center mb-2">
                <h3 className="text-xl font-bold text-white">Camera Check</h3>
                <p className="text-sm text-white/60 mt-1">Step 1 of 3</p>
            </div>

            {/* Video Preview Area */}
            <div className="my-6">
                {permission === 'prompt' && (
                    <div className="aspect-video bg-black/40 rounded-2xl border border-white/10 flex items-center justify-center">
                        <div className="text-center p-6">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-purple-500/10 flex items-center justify-center">
                                <Camera className="w-8 h-8 text-purple-400" />
                            </div>
                            <h4 className="text-base font-semibold text-white mb-2">Camera Access Required</h4>
                            <p className="text-sm text-white/60">We need access to your camera</p>
                        </div>
                    </div>
                )}

                {permission === 'granted' && (
                    <div className="aspect-video bg-black/60 rounded-2xl border border-white/10 relative overflow-hidden">
                        <img
                            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000&auto=format&fit=crop"
                            alt="Camera Preview"
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute top-4 right-4 px-3 py-1.5 bg-green-500/20 border border-green-500/30 rounded-full text-xs text-green-400 font-medium flex items-center gap-1.5">
                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                            Camera Active
                        </div>
                    </div>
                )}

                {permission === 'denied' && (
                    <div className="aspect-video bg-black/40 rounded-2xl border border-red-500/20 flex items-center justify-center">
                        <div className="text-center text-red-400">
                            <Camera className="w-12 h-12 mx-auto mb-2" />
                            <p className="text-sm">Camera access denied</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-4">
                {permission === 'prompt' && (
                    <Button
                        onClick={onGrantPermission}
                        className="w-full py-6 text-base font-semibold bg-purple-600 hover:bg-purple-700 text-white rounded-xl"
                    >
                        <Camera className="w-5 h-5 mr-2" />
                        Allow Camera Access
                    </Button>
                )}

                {permission === 'granted' && (
                    <div className="flex items-center gap-2 p-4 bg-green-500/10 border border-green-500/20 rounded-xl text-green-400">
                        <CheckCircle2 className="w-5 h-5 shrink-0" />
                        <span className="text-sm font-medium">Camera is working properly</span>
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
