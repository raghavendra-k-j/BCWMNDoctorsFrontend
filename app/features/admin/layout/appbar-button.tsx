/**
 * App Bar Button
 * Reusable button component for the admin app bar
 */

import { cn } from "@/ui/utils/cn";
import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";
import "./styles.css";

type AppBarButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    children: React.ReactNode;
};

export const AppBarButton = forwardRef<HTMLButtonElement, AppBarButtonProps>(
    ({ children, className, ...props }, ref) => {
        return (
            <button
                ref={ref}
                className={cn(
                    "flex items-center justify-center",
                    "size-(--appbar-button-size)",
                    "text-(--appbar-button-text)",
                    "hover:text-(--appbar-button-text-hover) hover:bg-(--appbar-button-bg-hover)",
                    "active:bg-(--appbar-button-bg-active)",
                    "transition-colors duration-(--transition-duration)",
                    "cursor-pointer",
                    className
                )}
                {...props}
            >
                {children}
            </button>
        );
    }
);

AppBarButton.displayName = "AppBarButton";
