import {
    Empty,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle
} from "@/ui/components/empty";
import { ShieldX } from "lucide-react";

export interface PatientPageForbiddenProps {
    message?: string;
    description?: string;
}

export function PatientPageForbidden({
    message = "Access Denied",
    description = "You don't have permission to access this page."
}: PatientPageForbiddenProps) {
    return (
        <Empty>
            <EmptyHeader>
                <EmptyMedia variant="icon" className="rounded-full">
                    <ShieldX className="size-10 text-destructive" />
                </EmptyMedia>
                <EmptyTitle className="font-semibold">{message}</EmptyTitle>
                <EmptyDescription className="text-base">{description}</EmptyDescription>
            </EmptyHeader>
        </Empty>
    );
}
