import React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '@/ui/utils/cn';
import { EasyAdminAppBar, type EasyAdminAppBarProps } from './easy-admin-appbar';

interface EasyAppbarPageLayoutProps {
    appBar: EasyAdminAppBarProps;
    children: React.ReactNode;
    asChild?: boolean;
    className?: string;
    bodyClassName?: string;
}

export function EasyAppbarPageLayout({
    appBar,
    children,
    asChild = false,
    className,
    bodyClassName
}: EasyAppbarPageLayoutProps) {
    const Comp = asChild ? Slot : 'div';
    return (
        <Comp className={cn('flex flex-col h-screen', className)}>
            <EasyAdminAppBar {...appBar} />
            <div className={cn('flex-1 overflow-auto', bodyClassName)}>
                {children}
            </div>
        </Comp>
    );
}
