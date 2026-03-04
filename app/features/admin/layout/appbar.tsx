/**
 * Admin App Bar - Top navigation with brand profile
 */
import { useSessionStore } from "@/features/session/context";
import { BrandTextLogo } from "@/features/shared/components/branding/brand-logo";
import { getUserHomeRoute } from "@/features/shared/routes/shared-routes";
import { Observer } from "mobx-react-lite";
import { Link } from "react-router";
import { AdminUserProfile } from "./appbar-profile";
import { AppBarMeetingIndicator } from "./appbar-meeting-indicator";
import "./styles.css";

export function AdminAppBar() {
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
                            <AppBarMeetingIndicator />
                            <AdminUserProfile />
                        </div>
                    </header>
                );
            }}
        </Observer>
    );
}