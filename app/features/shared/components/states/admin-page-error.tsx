import type { AppError } from "@/core/error/app-error";
import { baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle
} from "@/ui/components/empty";
import { AlertTriangle } from "lucide-react";
import { useTranslation } from "react-i18next";

/** Standard error state display for admin pages, showing error details and retry action.
 * Code Review: COMPLETED */
export function AdminPageError({ appError, onRetry }: { appError: AppError, onRetry: () => void }) {
    const {t} = useTranslation(baseNamespace);
    return (
        <Empty>
            <EmptyHeader>
                <EmptyMedia variant="icon">
                    <AlertTriangle className="size-12 text-destructive" />
                </EmptyMedia>
                <EmptyTitle className="font-bold text-lg">{appError.message}</EmptyTitle>
                <EmptyDescription className="text-sm">{appError.description}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
                {appError.allowRetry && (
                    <Button onClick={onRetry}>{t('actions.retry')}</Button>
                )}
            </EmptyContent>
        </Empty>
    );
}