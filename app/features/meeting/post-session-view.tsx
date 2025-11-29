import { cn } from "@/ui/utils/cn";
import { CheckCircle, Home, RotateCcw } from "lucide-react";

export function PostSessionView() {
    return (
        <div className="meeting-root flex h-screen w-full items-center justify-center p-4">
            <div className="meeting-panel flex w-full max-w-sm flex-col items-center gap-8 rounded-3xl p-10 text-center shadow-2xl backdrop-blur-xl">

                {/* Icon */}
                <div className="relative">

                    <div className="relative flex size-20 items-center justify-center rounded-full bg-gradient-to-b from-white/10 to-white/5 ring-1 ring-white/10">
                        <CheckCircle className="size-10 text-green-400 drop-shadow-sm" />
                    </div>
                </div>

                {/* Text */}
                <div className="space-y-2">
                    <h2 className="text-3xl font-bold tracking-tight text-white">Meeting Ended</h2>
                    <p className="text-base font-medium text-white/50">You have successfully left the consultation.</p>
                </div>

                {/* Actions */}
                <div className="flex w-full flex-col gap-3">
                    <button
                        onClick={() => window.location.reload()}
                        className="group flex w-full items-center justify-center gap-2.5 rounded-xl bg-white/5 px-4 py-3.5 text-sm font-semibold text-white transition-all hover:bg-white/10 hover:scale-[1.02] active:scale-[0.98]"
                    >
                        <RotateCcw className="size-4 text-white/70 transition-colors group-hover:text-white" />
                        Rejoin Meeting
                    </button>

                    <button
                        onClick={() => window.close()}
                        className="group flex w-full items-center justify-center gap-2.5 rounded-xl bg-[var(--color-primary-600)] px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[var(--color-primary-900)]/20 transition-all hover:bg-[var(--color-primary-500)] hover:shadow-[var(--color-primary-900)]/40 hover:scale-[1.02] active:scale-[0.98]"
                    >
                        <Home className="size-4" />
                        Return to Dashboard
                    </button>
                </div>

                <div className="text-xs font-medium text-white/20">
                    Aryamba Clinic Management
                </div>
            </div>
        </div>
    );
}
