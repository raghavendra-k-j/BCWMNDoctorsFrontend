import type { AppError } from "@/core/error/app-error";
import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { PiWarningFill } from "react-icons/pi";

interface PatientPageErrorProps {
    appError: AppError;
    onRetry: () => void;
    className?: string;
}

export function PatientPageError({ appError, onRetry, className }: PatientPageErrorProps) {
    const { t } = useTranslation("base");

    return (
        <div className={cn("flex flex-1 flex-col items-center justify-center gap-5 p-6 text-center", className)}>
            {/* Icon */}
            <PiWarningFill className="size-14 text-destructive" />

            {/* Message */}
            <div className="max-w-md space-y-2">
                <h3 className="text-xl font-semibold text-strong">
                    {appError.message}
                </h3>
                {appError.description && (
                    <p className="text-sm leading-relaxed">
                        {appError.description}
                    </p>
                )}
            </div>

            {/* Action */}
            {appError.allowRetry && (
                <Button onClick={onRetry} className="mt-1">
                    <RefreshCw className="size-4" />
                    {t("actions.retry")}
                </Button>
            )}
        </div>
    );
}

