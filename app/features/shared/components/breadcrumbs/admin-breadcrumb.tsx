import React from 'react';
import {
    Breadcrumb,
    BreadcrumbList,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/ui/components/breadcrumb';
import { cn } from '@/ui/utils/cn';

export type AdminBreadcrumbItemData = {
    label: string;
    link?: string | (() => void);
    isCurrent?: boolean;
};

export type AdminBreadcrumbsProps = {
    items: AdminBreadcrumbItemData[];
    className?: string;
};

export function AdminBreadcrumbs({ items, className }: AdminBreadcrumbsProps) {
    return (
        <Breadcrumb className={cn("px-6 py-1", className)}>
            <BreadcrumbList>
                {items.map((item, index) => (
                    <React.Fragment key={index}>
                        <BreadcrumbItem className='text-sm'>
                            {item.link ? (
                                typeof item.link === 'string' ? (
                                    <BreadcrumbLink href={item.link} className={cn("font-normal text-secondary", item.isCurrent && "font-semibold")}>{item.label}</BreadcrumbLink>
                                ) : (
                                    <BreadcrumbLink asChild>
                                        <button onClick={item.link} className={cn("hover:text-default transition-colors font-normal text-secondary", item.isCurrent && "font-semibold")}>
                                            {item.label}
                                        </button>
                                    </BreadcrumbLink>
                                )
                            ) : (
                                <BreadcrumbPage className={cn("font-normal text-default", item.isCurrent && "font-semibold")}>{item.label}</BreadcrumbPage>
                            )}
                        </BreadcrumbItem>
                        {index < items.length - 1 && <BreadcrumbSeparator />}
                    </React.Fragment>
                ))}
            </BreadcrumbList>
        </Breadcrumb>
    );
}

