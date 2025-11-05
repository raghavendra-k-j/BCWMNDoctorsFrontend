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
import { AlertCircle } from "lucide-react";

export function AdminPageError({ appError, onRetry }: { appError: AppError, onRetry: () => void }) {
    return (
        <Empty>
            <EmptyHeader>
                <EmptyMedia variant="icon" className="rounded-full">
                    <AlertCircle className="size-10 text-destructive" />
                </EmptyMedia>
                <EmptyTitle className="font-semibold">{appError.message}</EmptyTitle>
                <EmptyDescription className="text-base">{appError.description}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
                <Button variant="outline" onClick={onRetry}>Retry</Button>
            </EmptyContent>
        </Empty>
    );
}