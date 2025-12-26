import { useSessionStore } from "@/features/session/context";
import { ProfilePopoverContent } from "@/features/session/components/profile-popover-content";
import { BrandLogoImage } from "@/features/shared/components/branding/brand-logo";
import { adminHomeRoute } from "@/features/shared/routes/admin-routes";
import { patientHomePageRoute } from "@/features/shared/routes/patient-routes";
import { siteHomeRoute } from "@/features/shared/routes/site-routes";
import { serverFileUrl } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { ActionPopover } from "@/ui/components/popover";
import type { CurrentUser } from "@/domain/common/models/current-user";
import { ChevronDown, LayoutDashboard, User, Heart, Stethoscope, Activity, Shield } from "lucide-react";
import { observer } from "mobx-react-lite";
import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Link, useNavigate } from "react-router";

//#region OnboardingLayout
export function OnboardingLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="min-h-screen flex flex-col lg:flex-row">
            {/* Left Panel - Branded (Desktop only) */}
            <div className="hidden lg:flex lg:w-[420px] xl:w-[480px] shrink-0 bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 relative overflow-hidden">
                <LeftPanel />
            </div>

            {/* Right Panel - Content */}
            <div className="flex-1 flex flex-col min-h-screen bg-surface">
                {/* Mobile Header */}
                <div className="lg:hidden">
                    <MobileHeader />
                </div>
                
                {/* Desktop Header */}
                <div className="hidden lg:block">
                    <DesktopHeader />
                </div>

                {/* Main Content */}
                <main className="flex-1 flex justify-center px-6 py-8 lg:py-12">
                    <div className="w-full max-w-[400px]">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
//#endregion

//#region LeftPanel
function LeftPanel() {
    return (
        <div className="relative w-full h-full flex flex-col p-8 xl:p-10">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
                <div className="absolute top-20 left-10">
                    <Heart className="size-16 text-white" />
                </div>
                <div className="absolute top-40 right-16">
                    <Stethoscope className="size-20 text-white" />
                </div>
                <div className="absolute bottom-40 left-20">
                    <Activity className="size-14 text-white" />
                </div>
                <div className="absolute bottom-20 right-10">
                    <Shield className="size-18 text-white" />
                </div>
            </div>

            {/* Logo */}
            <Link to={siteHomeRoute} className="relative z-10">
                <BrandLogoImage className="h-10" inverted />
            </Link>

            {/* Center Content */}
            <div className="relative z-10 flex-1 flex flex-col justify-center">
                <h1 className="text-3xl xl:text-4xl font-bold text-white leading-tight mb-4">
                    Almost there!
                </h1>
                <p className="text-lg text-primary-100 leading-relaxed">
                    Complete a few quick steps to activate your account and get started.
                </p>
            </div>

            {/* Bottom Illustration/Icon */}
            <div className="relative z-10 flex items-center gap-3 text-primary-200">
                <Shield className="size-5" />
                <span className="text-sm">Your information is secure with us</span>
            </div>
        </div>
    );
}
//#endregion

//#region MobileHeader
function MobileHeader() {
    return (
        <header className="bg-gradient-to-r from-primary-600 to-primary-700 px-4 py-4">
            <div className="flex items-center justify-between">
                <Link to={siteHomeRoute}>
                    <BrandLogoImage className="h-8" inverted />
                </Link>
                <OnboardingUserProfile variant="light" />
            </div>
            <div className="mt-3">
                <p className="text-sm text-primary-100">Complete setup to get started</p>
            </div>
        </header>
    );
}
//#endregion

//#region DesktopHeader
function DesktopHeader() {
    return (
        <header className="h-16 border-b border-neutral-200 bg-white px-6">
            <div className="h-full flex items-center justify-end">
                <OnboardingUserProfile variant="dark" />
            </div>
        </header>
    );
}
//#endregion

//#region OnboardingUserProfile
const ProfileTrigger = forwardRef<
    HTMLButtonElement,
    { user: CurrentUser; variant: "light" | "dark" } & ButtonHTMLAttributes<HTMLButtonElement>
>(({ user, variant, ...props }, ref) => {
    const isLight = variant === "light";
    return (
        <button
            ref={ref}
            type="button"
            {...props}
            className={`cursor-pointer flex items-center gap-2 rounded-lg transition-all duration-200 px-2 py-1.5 ${
                isLight ? "hover:bg-white/10" : "hover:bg-neutral-100"
            }`}
            aria-label="User profile menu"
        >
            <Avatar
                id={user.idString}
                name={user.fullName}
                imageUrl={user.profileUrl ? serverFileUrl(user.profileUrl) : null}
                sizeClass="size-8"
                textSizeClass="text-sm"
                className="rounded-full shadow-sm"
            />
            <span className={`hidden sm:block font-medium text-sm max-w-[120px] truncate ${
                isLight ? "text-white" : "text-default"
            }`}>
                {user.fullName}
            </span>
            <ChevronDown className={`size-3.5 hidden sm:block ${
                isLight ? "text-primary-200" : "text-muted-foreground"
            }`} />
        </button>
    );
});
ProfileTrigger.displayName = "ProfileTrigger";

function DashboardActionButton({ user, onNavigate }: { user: CurrentUser; onNavigate: () => void }) {
    const dashboardRoute = user.isStaff ? adminHomeRoute : patientHomePageRoute;

    return (
        <Link
            to={dashboardRoute}
            onClick={onNavigate}
            className="flex items-center justify-center gap-2 w-full px-3 py-2 text-sm font-medium text-default hover:bg-neutral-100 rounded-lg transition-colors cursor-pointer border border-neutral-200"
        >
            {user.isStaff ? <LayoutDashboard size={16} /> : <User size={16} />}
            {user.isStaff ? "Dashboard" : "My Profile"}
        </Link>
    );
}

export const OnboardingUserProfile = observer(function OnboardingUserProfile({ 
    variant = "dark" 
}: { 
    variant?: "light" | "dark" 
}) {
    const sessionStore = useSessionStore();
    const navigate = useNavigate();

    if (!sessionStore.isLoggedIn) {
        return null;
    }

    const user = sessionStore.currentUser;
    const roleName = user.isStaff ? sessionStore.adminUser.sessionRole.name : undefined;

    const handleLogout = () => {
        sessionStore.logout();
        navigate(siteHomeRoute);
    };

    const handleNavigate = () => {
        // Popover will close automatically
    };

    return (
        <ActionPopover
            trigger={<ProfileTrigger user={user} variant={variant} />}
            side="bottom"
            align="end"
            contentClassName="p-0"
        >
            <ProfilePopoverContent
                user={user}
                roleName={roleName}
                onLogout={handleLogout}
                actionButton={<DashboardActionButton user={user} onNavigate={handleNavigate} />}
            />
        </ActionPopover>
    );
});
//#endregion

//#region StepCard
export interface StepCardProps {
    icon?: React.ElementType;
    title: string;
    description: string;
    children: React.ReactNode;
}

export function StepCard({ icon: Icon, title, description, children }: StepCardProps) {
    return (
        <div>
            {/* Header - matching AuthCardHeader style */}
            <div className="mb-6">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-strong">
                    {title}
                </h1>
                <p className="text-sm text-secondary mt-1 leading-relaxed">
                    {description}
                </p>
            </div>
            
            {/* Content */}
            <div>
                {children}
            </div>
        </div>
    );
}
//#endregion
