import type { AppError } from "@/core/error/app-error";
import { baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { ReadMore } from "@/ui/components/readmore";
import { cn } from "@/ui/utils/cn";
import { AlertCircle, RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";

/** A compact error display block for placing within smaller components like cards. */
export function ComponentError({ error, onRetry, className }: { error: Error | AppError, onRetry?: () => void, className?: string }) {
    const {t} = useTranslation(baseNamespace);
    
    return (
        <div className={cn("flex flex-col items-center justify-center p-6 text-center space-y-3 rounded-md bg-neutral-50/50", className)}>
            <div className="flex flex-col items-center gap-3 text-destructive w-full">
                <div className="flex items-start gap-2 w-full justify-center">
                    <AlertCircle className="size-5 shrink-0 mt-0.5" />
                    <div className="text-sm font-semibold text-left max-w-sm">
                        <ReadMore lines={2} showMoreText={t('actions.readMore')} showLessText={t('actions.showLess')}>
                            {error.message || "Failed to load data"}
                        </ReadMore>
                    </div>
                </div>
                
                {/* Description with Read More */}
                {'description' in error && error.description && (
                    <div className="w-full text-xs text-secondary bg-background rounded-md p-3 border border-default text-left max-w-sm">
                        <ReadMore lines={2} showMoreText={t('actions.readMore')} showLessText={t('actions.showLess')}>
                            {error.description}
                        </ReadMore>
                    </div>
                )}
            </div>
            {onRetry && (
                <Button variant="outline" size="sm" onClick={onRetry} className="h-8 shadow-sm">
                    <RefreshCw className="size-3.5 mr-1.5" />
                    {t('actions.retry')}
                </Button>
            )}
        </div>
    );
}
