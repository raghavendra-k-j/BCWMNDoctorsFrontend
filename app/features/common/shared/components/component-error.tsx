import type { AppError } from "@/core/error/app-error";
import { baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { ReadMore } from "@/ui/components/readmore";
import { cn } from "@/ui/utils/cn";
import { ApiError } from "@/infra/api/api-error";
import { AlertTriangle, ArrowRight, RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useLoginAgain } from "@/features/session/use-login-again";
import { SESSION_EXPIRY_STYLE } from "@/features/session/session-expired-dialog";
import { getSessionExpiryDialogData, getSessionExpiryCopy } from "@/features/session/session-expiry";

/** A compact error display block for placing within smaller components like cards. */
export function ComponentError({ error, onRetry, className }: { error: Error | AppError; onRetry?: () => void; className?: string }) {
    const { t } = useTranslation(baseNamespace);
    const loginAgain = useLoginAgain();

    const isAppError = "description" in error;
    const description = isAppError ? (error as AppError).description : null;
    const allowRetry = isAppError ? (error as AppError).allowRetry : true;
    const isUnauthorized = error instanceof ApiError && error.statusCode === 401;

    if (isUnauthorized) {
        const { reason, timeoutMinutes } = getSessionExpiryDialogData(error as ApiError);
        const { title, description: expiredDescription } = getSessionExpiryCopy({ reason, timeoutMinutes, t });
        const { Icon, iconTone } = SESSION_EXPIRY_STYLE[reason];

        return (
            <div className={cn("flex flex-col items-center gap-4 p-6 text-center", className)}>
                <div className={`flex items-center justify-center size-12 rounded-full shrink-0 ${iconTone}`}>
                    <Icon className="size-6" strokeWidth={2} />
                </div>
                <div className="flex flex-col items-center gap-1.5 w-full max-w-sm">
                    <p className="text-sm font-semibold text-strong leading-snug">{title}</p>
                    <p className="text-xs text-secondary leading-relaxed">{expiredDescription}</p>
                </div>
                <Button size="sm" onClick={loginAgain} className="h-8 gap-1.5 shadow-sm">
                    <ArrowRight className="size-3.5" />
                    {t("actions.loginAgain")}
                </Button>
            </div>
        );
    }

    return (
        <div className={cn("flex flex-col items-center gap-4 p-6 text-center", className)}>
            <div className="flex items-center justify-center size-12 rounded-full bg-destructive/10 text-destructive shrink-0">
                <AlertTriangle className="size-6" strokeWidth={2} />
            </div>
            <div className="flex flex-col items-center gap-1.5 w-full max-w-sm">
                <p className="text-sm font-semibold text-strong leading-snug">
                    {error.message || "Something went wrong"}
                </p>
                {description && (
                    <div className="text-xs text-secondary leading-relaxed">
                        <ReadMore lines={3} showMoreText={t("actions.readMore")} showLessText={t("actions.showLess")}>
                            {description}
                        </ReadMore>
                    </div>
                )}
            </div>
            {onRetry && allowRetry && (
                <Button variant="outline" size="sm" onClick={onRetry} className="h-8 gap-1.5 shadow-sm">
                    <RefreshCw className="size-3.5" />
                    {t("actions.retry")}
                </Button>
            )}
        </div>
    );
}
