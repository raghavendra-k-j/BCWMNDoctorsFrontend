import { Loader2 } from "lucide-react";
import { cn } from "@/ui/utils/cn";

export function Spinner({ className }: { className?: string }) {
    return <Loader2 className={cn("animate-spin text-primary", className)} />;
}