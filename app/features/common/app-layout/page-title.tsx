import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/ui/utils/cn";
import { Link } from "react-router";

export function PageTitle({ title, icon: Icon }: {
    title: React.ReactNode;
    icon?: React.ComponentType<{ className?: string }>;
}) {
    return (
        <h1 className="flex min-w-0 items-center gap-[var(--page-title-gap)] text-[length:var(--page-title-size)] font-[var(--page-title-weight)] text-[color:var(--page-title-color)]">
            {Icon && <Icon className="mr-[var(--page-title-icon-margin-right)] size-[var(--page-title-icon-size)] shrink-0" />}
            <span className="min-w-0">{title}</span>
        </h1>
    );
}

const pageCrumbItemVariants = cva(
    "flex min-w-0 items-center gap-[var(--page-crumb-gap)] text-[length:var(--page-crumb-size)]",
    {
        variants: {
            variant: {
                active: "font-[var(--page-crumb-active-weight)] text-[color:var(--page-crumb-active-color)]",
                inactive: "font-[var(--page-crumb-inactive-weight)] text-[color:var(--page-crumb-inactive-color)]",
            },
            interactive: {
                true: "hover:bg-[var(--page-crumb-hover-bg)] rounded-[var(--page-crumb-interactive-radius)] cursor-pointer",
            },
        },
        defaultVariants: {
            variant: "inactive",
            interactive: false,
        },
    }
);

export function PageCrumb({
    title,
    variant = "active",
    icon: Icon,
    onClick,
    to
}: VariantProps<typeof pageCrumbItemVariants> & {
    title: React.ReactNode;
    icon?: React.ComponentType<{ className?: string }>;
    onClick?: () => void;
    to?: string;
}) {
    const content = (
        <>
            {Icon && <Icon className="mr-[var(--page-crumb-icon-margin-right)] size-[var(--page-title-icon-size)] shrink-0" />}
            <span className="min-w-0">{title}</span>
        </>
    );

    if (to) {
        return (
            <Link to={to} className={cn(pageCrumbItemVariants({ variant, interactive: true }))}>
                {content}
            </Link>
        );
    }

    if (onClick) {
        return (
            <button type="button" onClick={onClick} className={cn(pageCrumbItemVariants({ variant, interactive: true }))}>
                {content}
            </button>
        );
    }

    return (
        <span className={cn(pageCrumbItemVariants({ variant }))}>
            {content}
        </span>
    );
}

export function PageCrumbSeparator() {
    return (
        <span className="mx-[var(--page-crumb-separator-margin-x)] shrink-0 text-[length:var(--page-crumb-separator-size)] text-[color:var(--page-crumb-separator-color)]">
            /
        </span>
    );
}
