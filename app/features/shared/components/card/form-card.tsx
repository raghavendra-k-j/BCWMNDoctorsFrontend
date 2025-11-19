import { cn } from "@/ui/utils/cn";
import { Slot } from "@radix-ui/react-slot";
import * as React from "react";

export interface FormCardProps extends React.ComponentProps<"div"> {
    asChild?: boolean;
}

export const FormCard = React.forwardRef<HTMLDivElement, FormCardProps>(
    ({ className, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "div";
        return (
            <Comp
                ref={ref}
                className={cn("bg-surface border-none rounded-none shadow-sm", className)}
                {...props}
            />
        );
    }
);

FormCard.displayName = "FormCard";

export const FormCardSection = React.forwardRef<HTMLDivElement, FormCardProps>(
    ({ className, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "div";
        return (
            <Comp
                ref={ref}
                className={cn("p-0 m-0", className)}
                {...props}
            />
        );
    }
);

FormCardSection.displayName = "FormCardSection";


export const FormSectionHeader = React.forwardRef<HTMLDivElement, FormCardProps>(
    ({ className, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "div";
        return (
            <Comp
                ref={ref}
                className={cn("border-b border-default flex items-center bg-primary-50/20", className)}
                {...props}
            />
        );
    }
);

FormSectionHeader.displayName = "FormSectionHeader";



export const FormSectionTitle = React.forwardRef<HTMLDivElement, FormCardProps>(
    ({ className, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "div";
        return (
            <Comp
                ref={ref}
                className={cn("text-base-p font-bold px-6 py-2 text-primary-700", className)}
                {...props}
            />
        );
    }
);
FormSectionHeader.displayName = "FormSectionHeader";



export const FormSectionContent = React.forwardRef<HTMLDivElement, FormCardProps>(
    ({ className, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "div";
        return (
            <Comp
                ref={ref}
                className={cn("", className)}
                {...props}
            />
        );
    }
);
FormSectionContent.displayName = "FormSectionContent";


export function FormSectionSeparator({ className }: { className?: string }) {
    return <div className={cn("h-px bg-border-default", className)} />;
}
FormSectionSeparator.displayName = "FormSectionSeparator";