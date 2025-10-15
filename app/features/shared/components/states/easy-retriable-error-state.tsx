import React from 'react';

import { AppError } from '@/core/error/app-error';
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent } from '@/ui/components/empty/empty';
import { Button } from '@/ui/components/button/button';

interface EasyRetriableErrorStateProps {
    error: AppError;
    icon?: React.ReactNode;
    onClickRetry: () => void;
}

export function EasyRetriableErrorState({ error, icon, onClickRetry }: EasyRetriableErrorStateProps) {
    return (
        <Empty>
            <EmptyHeader>
                {icon && <EmptyMedia variant="icon">{icon}</EmptyMedia>}
                <EmptyTitle>{error.message}</EmptyTitle>
                <EmptyDescription>{error.description}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
                <Button onClick={onClickRetry}>Retry</Button>
            </EmptyContent>
        </Empty>
    );
}
