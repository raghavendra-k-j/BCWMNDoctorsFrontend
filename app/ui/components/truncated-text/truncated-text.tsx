"use client"

import { TooltipView } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { Slot } from "@radix-ui/react-slot";
import * as React from "react";

type TruncatedTextProps = {
    children: React.ReactNode;
    className?: string;
    lines?: number;
    asChild?: boolean;
    showInTooltip?: boolean;
};

export const TruncatedText = React.forwardRef<HTMLElement, TruncatedTextProps>(
    ({ children, className, lines = 1, asChild = false, showInTooltip = true }, forwardedRef) => {
        const innerRef = React.useRef<HTMLElement | null>(null);
        const [isTruncated, setIsTruncated] = React.useState(false);
        const [tooltipText, setTooltipText] = React.useState("");

        const setRefs = React.useCallback(
            (node: HTMLElement | null) => {
                innerRef.current = node;
                if (typeof forwardedRef === "function") {
                    forwardedRef(node);
                } else if (forwardedRef) {
                    forwardedRef.current = node;
                }
            },
            [forwardedRef]
        );

        const checkTruncation = React.useCallback(() => {
            const node = innerRef.current;
            if (!node) {
                return;
            }

            const truncated = lines > 1
                ? node.scrollHeight > node.clientHeight + 1
                : node.scrollWidth > node.clientWidth + 1;

            setIsTruncated(truncated);
            setTooltipText(node.textContent?.trim() || "");
        }, [lines]);

        React.useEffect(() => {
            checkTruncation();

            const node = innerRef.current;
            if (!node || typeof ResizeObserver === "undefined") {
                return;
            }

            const observer = new ResizeObserver(() => {
                checkTruncation();
            });

            observer.observe(node);
            return () => observer.disconnect();
        }, [checkTruncation, children]);

        const Comp = asChild ? Slot : "span";
        const content = (
            <Comp
                ref={setRefs}
                className={cn(
                    "min-w-0 max-w-full",
                    lines > 1
                        ? "overflow-hidden [display:-webkit-box] [text-overflow:ellipsis] [word-break:break-word] [-webkit-box-orient:vertical]"
                        : "block truncate",
                    isTruncated && showInTooltip && "cursor-pointer",
                    className
                )}
                style={lines > 1 ? { WebkitLineClamp: lines } : undefined}
            >
                {children}
            </Comp>
        );

        if (!showInTooltip || !isTruncated || !tooltipText) {
            return content;
        }

        return (
            <TooltipView
                trigger={content}
                content={tooltipText}
                contentProps={{
                    variant: "light",
                    className: "max-w-[calc(100vw-40px)] sm:max-w-sm [overflow-wrap:anywhere]",
                }}
            />
        );
    }
);

TruncatedText.displayName = "TruncatedText";
