import { Camera } from "lucide-react";
import { cn } from "@/ui/utils/cn";

interface PreSessionCameraPreviewProps {
    permission: 'prompt' | 'granted' | 'denied';
    onGrantPermission: () => void;
}

export function PreSessionCameraPreview({
    permission,
    onGrantPermission
}: PreSessionCameraPreviewProps) {
    return (
        <div className="w-full aspect-video bg-black/40 rounded-3xl border border-white/10 overflow-hidden relative flex flex-col shadow-2xl">
            {/* Header / Status Overlay */}
            <div className="absolute top-0 left-0 right-0 p-6 z-10 flex justify-between items-start">
                <div className="bg-black/20 backdrop-blur-md px-4 py-2 rounded-full border border-white/5">
                    <div className="flex items-center gap-2">
                        <div className={cn(
                            "w-2 h-2 rounded-full",
                            permission === 'granted' ? "bg-green-500 animate-pulse" : "bg-red-500"
                        )} />
                        <span className="text-xs font-medium text-white/80">
                            {permission === 'granted' ? 'Camera Active' : 'Camera Off'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 flex items-center justify-center p-8 relative">
                {permission === 'prompt' && (
                    <div className="text-center max-w-sm relative z-10">
                        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                            <Camera className="w-10 h-10 text-white/40" />
                        </div>
                        <h3 className="text-2xl font-bold text-white mb-3">Camera Preview</h3>
                        <p className="text-white/60 mb-8">
                            We need access to your camera to show you a preview before you join the meeting.
                        </p>
                    </div>
                )}

                {permission === 'granted' && (
                    <div className="absolute inset-0">
                        <img
                            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000&auto=format&fit=crop"
                            alt="Camera Preview"
                            className="w-full h-full object-cover"
                        />
                    </div>
                )}

                {permission === 'denied' && (
                    <div className="text-center text-red-400 relative z-10">
                        <Camera className="w-16 h-16 mx-auto mb-4 opacity-50" />
                        <h3 className="text-xl font-semibold mb-2">Camera Access Denied</h3>
                        <p className="text-white/60 text-sm max-w-xs mx-auto">
                            Please enable camera access in your browser settings to continue.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
