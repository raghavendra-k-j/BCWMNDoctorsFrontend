/**
 * Admin App Bar
 * Top navigation bar with brand logo, sidebar toggle, global transcriber, and user profile
 */

import { BrandTextLogo } from "@/features/shared/components/branding/brand-logo";
import { GlobalRecordButton } from "@/features/transcribe";
import { PanelLeft, PanelLeftClose } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { AppBarButton } from "./appbar-button";
import { AdminUserProfile } from "./appbar-profile";
import { useAdminLayoutStore } from "./context";
import "./styles.css";


export function AdminAppBar() {
    const store = useAdminLayoutStore();
    
    return (
        <Observer>
            {() => (
                <header className="h-(--appbar-height) bg-(--appbar-bg) shadow-md z-50 flex items-center justify-between px-(--appbar-padding-x)">
                    <div className="flex items-center gap-(--appbar-gap)">
                        <AppBarButton onClick={() => store.toggleSidebar()}>
                            {store.isSidebarCollapsed ? (
                                <PanelLeft className="size-(--icon-size-md)" />
                            ) : (
                                <PanelLeftClose className="size-(--icon-size-md)" />
                            )}
                        </AppBarButton>
                        
                        <BrandTextLogo className="text-(--text-white-primary)" />
                    </div>
                    
                    <div className="flex items-center gap-(--appbar-gap)">
                        <GlobalRecordButton />
                        <AdminUserProfile />
                    </div>
                </header>
            )}
        </Observer>
    );
}

