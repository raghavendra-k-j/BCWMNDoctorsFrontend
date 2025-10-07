import React from 'react';

import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription, EmptyContent } from '@/ui/components/empty/empty';

interface EasyEmptyStateProps {
    icon?: React.ReactNode;
    message?: React.ReactNode;
    description?: React.ReactNode;
    actions?: React.ReactNode;
}

export function EasyEmptyState({ icon, message, description, actions }: EasyEmptyStateProps) {
    if (!message && !description) {
        throw new Error('Either message or description must be provided');
    }

    return (
        <Empty>
            <EmptyHeader>
                {icon && <EmptyMedia variant="icon">{icon}</EmptyMedia>}
                {message && <EmptyTitle>{message}</EmptyTitle>}
                {description && <EmptyDescription>{description}</EmptyDescription>}
            </EmptyHeader>
            {actions && <EmptyContent>{actions}</EmptyContent>}
        </Empty>
    );
}
