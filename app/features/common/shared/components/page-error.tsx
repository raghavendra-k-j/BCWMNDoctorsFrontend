import type { AppError } from "@/core/error/app-error";
import { baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { ReadMore } from "@/ui/components/readmore";
import { cn } from "@/ui/utils/cn";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";

/** Standard error state display for pages, showing error details and retry action. */
export function PageError({ error, onRetry, className }: { error: AppError, onRetry: () => void, className?: string }) {
    const { t } = useTranslation(baseNamespace);

    return (
        <div className={cn("flex flex-col items-center justify-center gap-5 p-12 text-center", className)}>

            {/* Icon Badge */}
            <div className="flex items-center justify-center size-16 rounded-full bg-destructive/10 text-destructive shrink-0">
                <AlertTriangle className="size-8" strokeWidth={2} />
            </div>

            {/* Text Hierarchy */}
            <div className="flex flex-col items-center gap-2 w-full max-w-md">
                <h3 className="text-base font-semibold text-strong leading-snug">
                    {error.message || "Something went wrong"}
                </h3>

                {error.description && (
                    <p className="text-sm text-secondary leading-relaxed">
                        <ReadMore lines={3} showMoreText={t('actions.readMore')} showLessText={t('actions.showLess')}>
                            {error.description}
                        </ReadMore>
                    </p>
                )}
            </div>

            {/* Retry Button */}
            {error.allowRetry && (
                <Button variant="outline" onClick={onRetry} className="gap-1.5 shadow-sm">
                    <RefreshCw className="size-4" />
                    {t('actions.retry')}
                </Button>
            )}
        </div>
    );
}
