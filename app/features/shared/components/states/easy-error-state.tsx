import React from 'react';

import { AppError } from '@/core/error/app-error';
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent } from '@/ui/components/empty/empty';

interface EasyAppErrorStateProps {
    error: AppError;
    icon?: React.ReactNode;
    actions?: React.ReactNode;
}

export function EasyAppErrorState({ error, icon, actions }: EasyAppErrorStateProps) {
    return (
        <Empty>
            <EmptyHeader>
                {icon && <EmptyMedia variant="icon">{icon}</EmptyMedia>}
                <EmptyTitle>{error.message}</EmptyTitle>
                <EmptyDescription>{error.description}</EmptyDescription>
            </EmptyHeader>
            {actions && <EmptyContent>{actions}</EmptyContent>}
        </Empty>
    );
}
