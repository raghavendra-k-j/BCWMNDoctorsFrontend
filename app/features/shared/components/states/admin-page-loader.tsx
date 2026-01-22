import { Center } from "@/ui/components/center";
import { Spinner } from "@/ui/components/spinner";
import { cn } from "@/ui/utils/cn";

/** A full-height centered loading spinner for admin pages.
 * Code Review: COMPLETED */
export function AdminPageLoader({ className }: { className?: string }) {
    return (
        <Center className={cn("h-full", className)}>
            <Spinner className="size-10" />
        </Center>
    );
}