<<<<<<< HEAD
import React from 'react';
import { cva, type VariantProps } from "class-variance-authority";
import { Link } from "react-router";

type AdminPageTitleProps = {
    title: string;
    icon?: React.ComponentType<{ className?: string }>;
};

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
                true: "hover:bg-neutral-100 rounded-sm",
            },
        },
        defaultVariants: {
            variant: "inactive",
            interactive: false,
        },
    }
);

type AdminPageCrumbItemProps = VariantProps<typeof adminPageCrumbItemVariants> & {
    title: string;
    icon?: React.ComponentType<{ className?: string }>;
    onClick?: () => void;
    to?: string;
};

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

export function AdminPageCrumbSeparator() {
    return (
        <span className="text-secondary text-sm mx-2">/</span>
    );
=======
export function AdminPageTitle({ title, icon: Icon }: { title: string; icon: React.ComponentType<{ className?: string }> }) {
    return (
        <h1 className="text-base font-bold flex items-center gap-1 text-secondary">
            <Icon className="size-5 mr-2" />
            <span>{title}</span>
        </h1>
    );
>>>>>>> feature/forgot-and-change-password
}