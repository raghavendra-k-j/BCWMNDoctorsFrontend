import type { AppError } from "@/core/error/app-error";
import { baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { ReadMore } from "@/ui/components/readmore";
import { cn } from "@/ui/utils/cn";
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

/** Standard error state display for pages, showing error details and retry action. */
export function PageError({ error, onRetry, className }: { error: AppError, onRetry: () => void, className?: string }) {
    const {t} = useTranslation(baseNamespace);
    return (
        <Empty className={cn(className)}>
            <EmptyHeader>
                <EmptyMedia variant="icon">
                    <AlertTriangle className="size-12 text-destructive" />
                </EmptyMedia>
                <EmptyTitle className="font-bold text-lg w-full max-w-lg mx-auto">
                    <ReadMore lines={2} showMoreText={t('actions.readMore')} showLessText={t('actions.showLess')}>
                        {error.message}
                    </ReadMore>
                </EmptyTitle>
                {error.description && (
                    <EmptyDescription className="text-sm text-left w-full max-w-lg bg-neutral-50 p-4 rounded-md border border-default mt-4 mx-auto">
                        <ReadMore lines={3} showMoreText={t('actions.readMore')} showLessText={t('actions.showLess')}>
                            {error.description}
                        </ReadMore>
                    </EmptyDescription>
                )}
            </EmptyHeader>
            <EmptyContent>
                {error.allowRetry && (
                    <Button onClick={onRetry}>{t('actions.retry')}</Button>
                )}
            </EmptyContent>
        </Empty>
    );
}
