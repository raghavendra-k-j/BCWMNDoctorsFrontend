import type { AppError } from "@/core/error/app-error";
import { ApiError } from "@/infra/api/api-error";
import { Button } from "@/ui/components/button";
import { AlertCircle, FileX, Home, RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

type SitePageErrorProps = {
    appError: AppError;
    onRetry?: () => void;
};

/**
 * Check if the error is a 404/Not Found error
 */
function isNotFoundError(error: AppError): boolean {
    return error instanceof ApiError && error.statusCode === 404;
}

/**
 * 404 Not Found UI - Clean and user-friendly
 */
function NotFoundView() {
    const { t } = useTranslation('site');
    
    return (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center min-h-[400px]">
            <div className="w-24 h-24 rounded-full bg-primary-50 flex items-center justify-center mb-6">
                <FileX className="size-12 text-primary-400" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-strong mb-3">
                {t('notfound.title')}
            </h1>
            <p className="text-base text-secondary max-w-md mb-8 leading-relaxed">
                {t('notfound.description')}
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
                <Link to="/">
                    <Button className="min-w-[140px]">
                        <Home className="size-4 mr-2" />
                        {t('notfound.actions.home')}
                    </Button>
                </Link>
            </div>
        </div>
    );
}

/**
 * Generic error UI with retry option
 */
function GenericErrorView({ appError, onRetry }: { appError: AppError; onRetry?: () => void }) {
    const { t } = useTranslation('site');
    
    return (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center min-h-[400px]">
            <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center mb-6">
                <AlertCircle className="size-10 text-red-400" />
            </div>
            <h1 className="text-xl md:text-2xl font-bold text-strong mb-3">
                {appError.message || t('error.title')}
            </h1>
            <p className="text-base text-secondary max-w-md mb-8 leading-relaxed">
                {appError.description || t('error.description')}
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
                {onRetry && appError.allowRetry && (
                    <Button variant="outline" onClick={onRetry}>
                        <RefreshCw className="size-4 mr-2" />
                        {t('error.actions.retry')}
                    </Button>
                )}
                <Link to="/">
                    <Button variant="ghost">
                        <Home className="size-4 mr-2" />
                        {t('error.actions.home')}
                    </Button>
                </Link>
            </div>
        </div>
    );
}

/**
 * Site page error component with proper handling for 404 and other errors
 */
export function SitePageError({ appError, onRetry }: SitePageErrorProps) {
    if (isNotFoundError(appError)) {
        return <NotFoundView />;
    }
    return <GenericErrorView appError={appError} onRetry={onRetry} />;
}

