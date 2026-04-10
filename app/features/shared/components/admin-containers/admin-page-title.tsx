import React from 'react';
import { cva, type VariantProps } from "class-variance-authority";
import { Link } from "react-router";

type AdminPageTitleProps = {
    title: React.ReactNode;
    icon?: React.ComponentType<{ className?: string }>;
};

/** Displays a page title with an optional icon and standard styling.
 * Typically used as a leaf node in breadcrumbs or headers.
 * Code Review: COMPLETED
 */
export function AdminPageTitle({ title, icon: Icon }: AdminPageTitleProps) {
    return (
        <h1 className="flex min-w-0 items-center gap-1 text-sm font-semibold text-default">
            {Icon && <Icon className="mr-2 size-4 shrink-0" />}
            <span className="min-w-0">{title}</span>
        </h1>
    );
}

const adminPageCrumbItemVariants = cva(
    "text-base-m font-normal flex min-w-0 items-center gap-1",
    {
        variants: {
            variant: {
                active: "font-semibold text-default",
                inactive: "text-secondary",
            },
            interactive: {
                true: "hover:bg-neutral-100 rounded-sm cursor-pointer",
            },

        },
        defaultVariants: {
            variant: "inactive",
            interactive: false,
        },
    }
);

type AdminPageCrumbItemProps = VariantProps<typeof adminPageCrumbItemVariants> & {
    title: React.ReactNode;
    icon?: React.ComponentType<{ className?: string }>;
    onClick?: () => void;
    to?: string;
};

/** Renders a breadcrumb item, optionally interactive as a link or button.
 * Visual style changes based on `variant` (active/inactive) and interactivity.
 * Code Review: COMPLETED
 */
export function AdminPageCrumb({ title, variant = 'active', icon: Icon, onClick, to }: AdminPageCrumbItemProps) {
    const content = (
        <>
            {Icon && <Icon className="mr-2 size-4 shrink-0" />}
            <span className="min-w-0">{title}</span>
        </>
    );
    if (to) {
        return (
            <Link to={to} className={adminPageCrumbItemVariants({ variant, interactive: true })}>
                {content}
            </Link>
        );
    }
    if (onClick) {
        return (
            <button onClick={onClick} className={adminPageCrumbItemVariants({ variant, interactive: true })}>
                {content}
            </button>
        );
    }

    return (
        <span className={adminPageCrumbItemVariants({ variant })}>
            {content}
        </span>
    );
}



/** Renders a simple slash separator for breadcrumbs.
 * Place this between `AdminPageCrumb` components.
 * Code Review: COMPLETED
 */
export function AdminPageCrumbSeparator() {
    return (
        <span className="mx-2 shrink-0 text-sm text-secondary">/</span>
    );
}
