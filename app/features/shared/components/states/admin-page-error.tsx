import type { AppError } from "@/core/error/app-error";
import { Button } from "@/ui/components/button";
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle
} from "@/ui/components/empty";
import { AlertTriangle } from "lucide-react";

export function AdminPageError({ appError, onRetry }: { appError: AppError, onRetry: () => void }) {
    return (
        <Empty>
            <EmptyHeader>
                <EmptyMedia variant="icon">
                    <AlertTriangle className="size-12 text-destructive" />
                </EmptyMedia>
                <EmptyTitle className="font-bold text-lg">{appError.message}</EmptyTitle>
                <EmptyDescription className="text-sm">{appError.description}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
                <Button onClick={onRetry}>Retry</Button>
            </EmptyContent>
        </Empty>
    );
}