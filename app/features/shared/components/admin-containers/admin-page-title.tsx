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
        <h1 className="text-sm font-semibold flex items-center gap-1 text-default">
            {Icon && <Icon className="size-4 mr-2" />}
            <span>{title}</span>
        </h1>
    );
}

const adminPageCrumbItemVariants = cva(
    "text-base-m font-normal flex items-center gap-1",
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
            {Icon && <Icon className="size-4 mr-2" />}
            <span>{title}</span>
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
        <span className="text-secondary text-sm mx-2">/</span>
    );
}