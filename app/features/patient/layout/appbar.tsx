/**
 * Patient AppBar - Top navigation bar for patient portal
 */

import { AppBarUserProfile } from "@/features/session/components/app-user-profile";
import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { Menu } from "lucide-react";
import { usePatientLayoutStore } from "./context";
import styles from "./styles.module.css";

export function PatientAppBar() {
    const layoutStore = usePatientLayoutStore();

    return (
        <div className={cn("shadow-xs z-50 flex items-center justify-between px-4", styles.appbar)}>
            <div className="flex items-center gap-2">
                <Button
                    className="flex lg:hidden shadow-none text-on-primary hover:text-on-primary hover:bg-white/10"
                    variant="ghost"
                    onClick={() => layoutStore.openDrawer()}
                >
                    <Menu className="size-5" />
                </Button>
                <BrandLogo
                    hideText={false}
                    showImage={false}
                    inverted={true}
                    textClassName="text-lg lg:text-xl"
                    imageClassName="h-7 w-auto"
                />
            </div>
            <AppBarUserProfile isDarkBg={true} />
        </div>
    );
}
