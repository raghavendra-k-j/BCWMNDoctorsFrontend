import { Center } from "@/ui/components/center";
import { Spinner } from "@/ui/components/spinner";
import { cn } from "@/ui/utils/cn";

/** A minimal loading spinner for smaller component spaces, like simple forms or cards. */
export function ComponentLoader({ className }: { className?: string }) {
    return (
        <Center className={cn("p-8 w-full min-h-[100px]", className)}>
            <Spinner className="size-8 text-primary/80" />
        </Center>
    );
}
