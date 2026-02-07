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

            {/* RIGHT PANEL / RAIL */}
            <div
                className={clsx(
                    "relative transition-all duration-300",
                    collapsed ? "w-10" : "w-[360px]"
                )}
            >
                {/* TOGGLE BUTTON */}

                <button
                    type="button"
                    title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                    onClick={() => setCollapsed((v) => !v)}
                    className={clsx(
                        `
      absolute
      -left-3
      top-6
      z-50
      h-7
      w-7
      rounded-full
      bg-white
      shadow-md
      flex
      items-center
      justify-center
      hover:bg-gray-50
      transition
      duration-300
      transform
      hover:scale-110
      hover:-rotate-12
    `,
                        !collapsed && "border border-gray-200"
                    )}
                >

                    <span
                        className={clsx(
                            "block w-0 h-0 border-y-[6px] border-y-transparent",
                            collapsed
                                ? "border-l-[8px] border-l-blue-600"
                                : "border-r-[8px] border-r-blue-600"
                        )}
                    />
                </button>



                {/* COLLAPSED RAIL */}
                {collapsed ? (
                    <div
                        className={clsx(
                            heightClass,
                            "flex items-center justify-center  rounded-lg bg-white"
                        )}
                    >
                        <div className="flex items-center gap-2 rotate-90 text-sm font-semibold whitespace-nowrap">
                            {railTitle}
                        </div>
                    </div>
                ) : (
                    /* EXPANDED PANEL */
                    <FormCard className={`${heightClass} overflow-y-auto`}>
                        {right}
                    </FormCard>
                )}
            </div>
        </div>
    );
}
