import { Button } from "@/ui/components/button";
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle
} from "@/ui/components/empty";
import { AlertCircle } from "lucide-react";

interface SitePageErrorProps {
    message: string;
    onRetry: () => void;
}

export function SitePageError({ message, onRetry }: SitePageErrorProps) {
    return (
        <Empty>
            <EmptyHeader>
                <EmptyMedia variant="icon" className="rounded-full">
                    <AlertCircle className="size-10 text-destructive" />
                </EmptyMedia>
                <EmptyTitle className="font-semibold">Error</EmptyTitle>
                <EmptyDescription className="text-base">{message}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
                <Button variant="outline" onClick={onRetry}>Retry</Button>
            </EmptyContent>
        </Empty>
    );
}