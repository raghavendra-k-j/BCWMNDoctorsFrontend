import type { AppError } from "@/core/error/app-error";
import { baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { ReadMore } from "@/ui/components/readmore";
import { cn } from "@/ui/utils/cn";
import { ApiError } from "@/infra/api/api-error";
import { AlertTriangle, LogIn, RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useSessionStore } from "@/features/session/context";
import { getLoginPageRoute } from "@/features/shared/routes/shared-routes";
import { useNavigate } from "react-router";
import { getSiteHomePath } from "@/features/shared/utils/site-nav-utils";
import type { UserType } from "@/domain/common/models/user-type";

/** A compact error display block for placing within smaller components like cards. */
export function ComponentError({ error, onRetry, className }: { error: Error | AppError, onRetry?: () => void, className?: string }) {
    const { t } = useTranslation(baseNamespace);

    const isAppError = 'description' in error;
    const description = isAppError ? (error as AppError).description : null;
    const allowRetry = isAppError ? (error as AppError).allowRetry : true;
    const isUnauthorized = error instanceof ApiError && error.statusCode === 401;

    const sessionStore = useSessionStore();
    const navigate = useNavigate();

    const handleLoginAgain = () => {
        let redirectRoute = getSiteHomePath();
        const userType: UserType | null = sessionStore.isLoggedIn ? sessionStore.currentUser.userType : null;
        if (sessionStore.isLoggedIn) {
            sessionStore.logout();
            if (userType) {
                redirectRoute = getLoginPageRoute(userType);
            }
        }
        navigate(redirectRoute);
    };

    return (
        <div className={cn("flex flex-col items-center gap-4 p-6 text-center", className)}>

            {/* Icon Badge */}
            <div className="flex items-center justify-center size-12 rounded-full bg-destructive/10 text-destructive shrink-0">
                <AlertTriangle className="size-6" strokeWidth={2} />
            </div>

            {/* Text Hierarchy */}
            <div className="flex flex-col items-center gap-1.5 w-full max-w-sm">
                <p className="text-sm font-semibold text-strong leading-snug">
                    {error.message || "Something went wrong"}
                </p>

                {description && (
                    <div className="text-xs text-secondary leading-relaxed">
                        <ReadMore lines={3} showMoreText={t('actions.readMore')} showLessText={t('actions.showLess')}>
                            {description}
                        </ReadMore>
                    </div>
                )}
            </div>

            {/* Retry / Login Button */}
            {isUnauthorized ? (
                <Button size="sm" onClick={handleLoginAgain} className="h-8 gap-1.5 shadow-sm">
                    <LogIn className="size-3.5" />
                    {t('actions.loginAgain')}
                </Button>
            ) : onRetry && allowRetry && (
                <Button variant="outline" size="sm" onClick={onRetry} className="h-8 gap-1.5 shadow-sm">
                    <RefreshCw className="size-3.5" />
                    {t('actions.retry')}
                </Button>
            )}
        </div>
    );
}
