import { type ReactNode } from "react";

interface PageHeadingProps {
    title: ReactNode;
    subtitle: ReactNode;
}

export function PageHeading({ title, subtitle }: PageHeadingProps) {
    return (
        <div className="space-y-.5">
            <h2 className="text-lg font-bold text-default">{title}</h2>
            <p className="text-sm text-secondary">{subtitle}</p>
        </div>
    );
}