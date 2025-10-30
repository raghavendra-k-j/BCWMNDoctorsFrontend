import React from 'react';
import { cn } from '@/ui/utils/cn';

export interface EasyAdminAppBarProps {
    startContent?: React.ReactNode;
    endContent?: React.ReactNode;
    className?: string;
}

export function EasyAdminAppBar({ startContent, endContent, className }: EasyAdminAppBarProps) {
    return (
        <div
            className={cn(
                'flex items-center justify-between min-h-14 border-b border-default shadow-sm bg-surface px-4',
                className
            )}
        >
            <div className="flex items-center">{startContent}</div>
            <div className="flex items-center">{endContent}</div>
        </div>
    );
}

interface EasyAdminAppBarTitleProps {
    children: React.ReactNode;
    className?: string;
}

export function EasyAdminAppBarTitle({ children, className }: EasyAdminAppBarTitleProps) {
    return (
        <h1 className={cn('text-base font-semibold text-default', className)}>
            {children}
        </h1>
    );
}
