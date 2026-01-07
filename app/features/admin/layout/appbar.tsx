/**
 * Admin App Bar - Top navigation with brand, transcriber and profile
 */

import { BrandTextLogo } from "@/features/shared/components/branding/brand-logo";
import { GlobalRecordButton } from "@/features/transcribe";
import { Observer } from "mobx-react-lite";
import { AdminUserProfile } from "./appbar-profile";
import { useAdminLayoutStore } from "./context";
import { useSessionStore } from "@/features/session/context";
import { getUserHomeRoute } from "@/features/shared/routes/shared-routes";
import { Link } from "react-router";
import "./styles.css";

export function AdminAppBar() {
    const store = useAdminLayoutStore();
    const sessionStore = useSessionStore();
    
    return (
        <Observer>
            {() => {
                const user = sessionStore.currentUser;
                const homeRoute = getUserHomeRoute(user.userType);

                return (
                    <header className="h-(--appbar-height) bg-(--appbar-bg) shadow-md z-50 flex items-center justify-between px-(--appbar-padding-x)">
                        {/* Left: Brand */}
                        <div className="flex items-center gap-(--appbar-gap)">
                            <Link to={homeRoute} className="no-underline hover:opacity-90 transition-opacity">
                                <BrandTextLogo className="text-(--text-white-primary)" />
                            </Link>
                        </div>
                        
                        {/* Right: Actions */}
                        <div className="flex items-center gap-(--appbar-gap)">
                            <GlobalRecordButton />
                            <AdminUserProfile />
                        </div>
                    </header>
                );
            }}
        </Observer>
    );
}
