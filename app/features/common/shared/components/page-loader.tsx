import { Center } from "@/ui/components/center";
import { Spinner } from "@/ui/components/spinner";
import { cn } from "@/ui/utils/cn";

/** A full-height centered loading spinner for pages. */
export function PageLoader({ className }: { className?: string }) {
    return (
        <Center className={cn("h-full", className)}>
            <Spinner className="size-10" />
        </Center>
    );
}
