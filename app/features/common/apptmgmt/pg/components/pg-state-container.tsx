import { cn } from "@/ui/utils/cn";
import type { LucideIcon } from "lucide-react";
import { motion } from "motion/react";
import { ApptInfoHeader } from "./appt-info-header";
import { MobileRefreshButton } from "@/features/shared/components/mobile-refresh-button";

export interface PgStateContainerProps {
    icon: LucideIcon;
    iconBgClass: string;
    iconColorClass: string;
    headerBgClass: string;
    title: string;
    description?: string;
    details?: React.ReactNode;
    children?: React.ReactNode;
    showRefreshButton?: boolean;
}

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

export function PgStateContainer({
    icon: Icon,
    iconBgClass,
    iconColorClass,
    headerBgClass,
    title,
    description,
    details,
    children,
    showRefreshButton = true
}: PgStateContainerProps) {
    return (
        <motion.div 
            className="bg-surface/80 backdrop-blur-sm shadow-lg border border-default rounded-(--card-radius) overflow-hidden"
            {...containerAnimation}
        >
            {/* #region Status Header */}
            <div className={cn("px-4 py-3 flex items-center gap-3", headerBgClass)}>
                <Icon className="size-5 shrink-0 text-white" />
                <span className="text-base font-semibold text-white">
                    {title}
                </span>
                {showRefreshButton && (
                    <div className="ml-auto">
                        <MobileRefreshButton variant="dark" />
                    </div>
                )}
            </div>
            {/* #endregion */}

            {/* #region Appointment Info */}
            <ApptInfoHeader />
            {/* #endregion */}

            {/* #region Main Content */}
            <div className="flex flex-col items-center justify-center p-6 text-center min-h-[220px]">
                <motion.div 
                    className={cn(
                        "flex items-center justify-center size-20 rounded-full mb-5",
                        iconBgClass
                    )}
                    {...iconAnimation}
                >
                    <Icon className={cn("size-10", iconColorClass)} />
                </motion.div>

                <motion.div {...contentAnimation}>
                    {description && (
                        <p className="text-sm text-secondary max-w-sm mb-4">
                            {description}
                        </p>
                    )}

                    {details && (
                        <div className="w-full max-w-sm mt-2 mb-4">
                            {details}
                        </div>
                    )}

                    {children && (
                        <div className="w-full flex flex-col gap-2 mt-4">
                            {children}
                        </div>
                    )}
                </motion.div>
            </div>
            {/* #endregion */}
        </motion.div>
    );
}
