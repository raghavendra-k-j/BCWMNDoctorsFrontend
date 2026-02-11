import { FormCard } from "@/features/shared/components/card/form-card";
import React from "react";
import clsx from "clsx";

type Props = {
    left: React.ReactNode;
    right: React.ReactNode;
    heightClass?: string;
    railTitle?: string;
};

export function TwoColumnScrollableLayout({
    left,
    right,
    railTitle = "Appointments & LastVisit",
    heightClass = "h-[calc(100vh-210px)]",
}: Props) {
    const [collapsed, setCollapsed] = React.useState(true);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-4 relative">
            {/* LEFT PANEL */}
            <div className="min-w-0">
                <FormCard className={`${heightClass} overflow-y-auto scrollbar-hide`}>
                    {left}
                </FormCard>
            </div>
            {right}
        </div>
    );
}
