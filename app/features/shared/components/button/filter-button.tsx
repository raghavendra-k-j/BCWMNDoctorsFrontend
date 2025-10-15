import { Button } from "@/ui/components/button";
import { ChevronDown } from "lucide-react";
import { forwardRef } from "react";
import { cn } from "@/ui/utils/cn";

type ButtonProps = React.ComponentProps<typeof Button>;

interface FilterButtonProps extends Omit<ButtonProps, 'children'> {
    children: React.ReactNode;
}

export const FilterButton = forwardRef<HTMLButtonElement, FilterButtonProps>(
    ({ children, className, ...buttonProps }, ref) => {
        return (
            <Button {...buttonProps} variant="outline" ref={ref} className={cn("justify-between", className)}>
                <span className="truncate">
                    {children}
                </span>
                <ChevronDown className="size-4 shrink-0" />
            </Button>
        );
    }
);

FilterButton.displayName = "FilterButton";
