import { Spinner } from "@/ui/components/spinner";
import { Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { ApptInfoHeader } from "./appt-info-header";

const containerAnimation = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.3, ease: "easeOut" as const }
};

const iconAnimation = {
    initial: { scale: 0, opacity: 0 },
    animate: { scale: 1, opacity: 1 },
    transition: { type: "spring" as const, stiffness: 260, damping: 20, delay: 0.1 }
};

const contentAnimation = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.3, delay: 0.2 }
};

export function PaymentCapturingView() {
    return (
        <motion.div 
            className="bg-surface/80 backdrop-blur-sm shadow-lg border border-default rounded-(--card-radius) overflow-hidden"
            {...containerAnimation}
        >
            {/* #region Status Header */}
            <div className="px-4 py-3 flex items-center gap-3 bg-primary-600">
                <Loader2 className="size-5 shrink-0 text-white animate-spin" />
                <span className="text-base font-semibold text-white">
                    Processing Payment
                </span>
            </div>
            {/* #endregion */}

            {/* #region Appointment Info */}
            <ApptInfoHeader />
            {/* #endregion */}

            {/* #region Main Content */}
            <div className="flex flex-col items-center justify-center p-6 text-center min-h-[220px]">
                <motion.div 
                    className="flex items-center justify-center size-20 rounded-full mb-5 bg-primary-200"
                    {...iconAnimation}
                >
                    <Spinner className="size-10 text-primary-700" />
                </motion.div>

                <motion.p 
                    className="text-sm text-secondary max-w-sm"
                    {...contentAnimation}
                >
                    Please wait while we confirm your payment. Do not close this window.
                </motion.p>
            </div>
            {/* #endregion */}
        </motion.div>
    );
}
