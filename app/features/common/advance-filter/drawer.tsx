import { X } from "lucide-react";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
} from "@/ui/components/drawer/drawer";
import { Button } from "@/ui/components/button";

interface FilterDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children?: React.ReactNode;

    // Optional Footer Controls
    showFooter?: boolean;
    onReset?: () => void;
    onApply?: () => void;
    resetLabel?: string;
    applyLabel?: string;
}

export function FilterDrawer({
    isOpen,
    onClose,
    title,
    children,
    showFooter = false,
    onReset,
    onApply,
    resetLabel = "Reset",
    applyLabel = "Apply",
}: FilterDrawerProps) {
    return (
        <Drawer
            direction="right"
            open={isOpen}
            onOpenChange={(open) => !open && onClose()}
        >
            <DrawerContent
                style={{ width: "100vw", maxWidth: "100vw" }}
                className="md:!w-[420px] md:!max-w-[420px] !h-full flex flex-col"
            >
                {/* Header */}
                <DrawerHeader className="bg-primary text-white !flex-row !items-center justify-between shrink-0 shadow-lg">
                    <DrawerTitle className="text-white font-bold text-base leading-none">
                        {title}
                    </DrawerTitle>

                    <DrawerClose asChild>
                        <button className="w-9 h-9 flex items-center justify-center rounded-lg bg-white/15 text-white hover:bg-white/25 transition-colors duration-200 shrink-0">
                            <X className="w-5 h-5" />
                        </button>
                    </DrawerClose>
                </DrawerHeader>

                {/* Body */}
                {children && (
                    <div className="flex-1 overflow-y-auto bg-neutral-50">
                        {children}
                    </div>
                )}


                {/* Optional Footer */}
                {showFooter && (
                    <DrawerFooter className="bg-white border-t border-neutral-200 px-4 py-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] shrink-0">
                        <div className="flex gap-3">
                            {onReset && (
                                <Button
                                    variant="outline"
                                    className="flex-1"
                                    onClick={onReset}
                                >
                                    {resetLabel}
                                </Button>
                            )}

                            {onApply && (
                                <Button
                                    variant="default"
                                    className="flex-1"
                                    onClick={onApply}
                                >
                                    {applyLabel}
                                </Button>
                            )}
                        </div>
                    </DrawerFooter>
                )}
            </DrawerContent>
        </Drawer>
    );
}