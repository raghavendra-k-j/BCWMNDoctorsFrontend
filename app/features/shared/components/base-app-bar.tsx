import { BrandLogoImage } from "@/features/shared/components/branding/brand-logo";
import { useSessionStore } from "@/features/session/context";
import { SiteUserProfile } from "@/features/site/shared/components/site-user-profile";
import { siteHomeRoute } from "@/features/shared/routes/site-routes";
import { cn } from "@/ui/utils/cn";
import { observer } from "mobx-react-lite";
import { Link } from "react-router";

interface BaseAppBarProps {
    className?: string;
    disableNavigation?: boolean;
}

export const BaseAppBar = observer(function BaseAppBar({
    className,
    disableNavigation = false
}: BaseAppBarProps) {
    const sessionStore = useSessionStore();
    const isLoggedIn = sessionStore.isLoggedIn;

    return (
        <header
            className={cn(
                "shrink-0 h-14 px-4 lg:px-6",
                "flex items-center justify-between",
                "bg-surface border-b border-default shadow-sm",
                className
            )}
        >
            <Link to={siteHomeRoute} className="flex items-center">
                <BrandLogoImage className="h-8 lg:h-9 w-auto" />
            </Link>
            {isLoggedIn && <SiteUserProfile disableNavigation={disableNavigation} />}
        </header>
    );
});
