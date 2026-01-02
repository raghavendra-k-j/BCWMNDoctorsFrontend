import { Avatar } from "@/ui/components/avatar";
import { ActionPopover } from "@/ui/components/popover";
import { ChevronDown, LayoutDashboard, User } from "lucide-react";
import { observer } from "mobx-react-lite";
import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";
import { Link, useNavigate } from "react-router";
import { useSessionStore } from "@/features/session/context";
import { ProfilePopoverContent } from "@/features/session/components/profile-popover-content";
import { adminHomeRoute } from "@/features/shared/routes/admin-routes";
import { patientHomePageRoute } from "@/features/shared/routes/patient-routes";
import { adminLoginRoute, patientLoginRoute } from "@/features/shared/routes/auth-routes";
import { serverFileUrl } from "@/infra/api/server-file";
import { useTranslation } from "react-i18next";
import type { CurrentUser } from "@/domain/common/models/current-user";

/**
 * Trigger button styled for light site header
 */
const SiteProfileTrigger = forwardRef<
  HTMLButtonElement,
  { user: CurrentUser } & ButtonHTMLAttributes<HTMLButtonElement>
>(({ user, ...props }, ref) => {
  return (
    <button
      ref={ref}
      type="button"
      {...props}
      className="cursor-pointer flex items-center gap-2 rounded-lg hover:bg-primary-50 transition-all duration-200 lg:px-2 lg:py-1"
      aria-label="User profile menu"
    >
      <Avatar
        id={user.idString}
        name={user.fullName}
        imageUrl={user.profileUrl ? serverFileUrl(user.profileUrl) : null}
        sizeClass="size-9"
        textSizeClass="text-sm"
        className="rounded-full shadow-sm"
      />
      <div className="hidden lg:flex flex-col items-start">
        <span className="text-default font-medium text-sm max-w-[160px] truncate">
          {user.fullName}
        </span>
        <span className="text-secondary text-xs max-w-[160px] truncate">
          {user.email}
        </span>
      </div>
      <ChevronDown className="size-3.5 text-default hidden lg:block" />
    </button>
  );
});
SiteProfileTrigger.displayName = "SiteProfileTrigger";

/**
 * Dashboard button for site profile popover
 */
function DashboardActionButton({ user, onNavigate }: { user: CurrentUser; onNavigate: () => void }) {
  const { t } = useTranslation('site');
  const dashboardRoute = user.isStaff ? adminHomeRoute : patientHomePageRoute;
  
  return (
    <Link
      to={dashboardRoute}
      onClick={onNavigate}
      className="flex items-center justify-center gap-2 w-full px-3 py-2 text-sm font-medium text-default hover:bg-neutral-100 rounded-lg transition-colors cursor-pointer border border-neutral-200"
    >
      {user.isStaff ? <LayoutDashboard size={16} /> : <User size={16} />}
      {user.isStaff ? t('nav.dashboard') : t('nav.profile')}
    </Link>
  );
}

/**
 * When user is not logged in, we don't show anything here
 * Login options are in the navigation menu
 */
function SiteLoginButtons() {
  return null;
}

/**
 * User profile component specifically styled for the marketing site header.
 * Shows login buttons when not logged in, and user avatar with dropdown when logged in.
 */
export const SiteUserProfile = observer(function SiteUserProfile() {
  const sessionStore = useSessionStore();
  const navigate = useNavigate();

  if (!sessionStore.isLoggedIn) {
    return <SiteLoginButtons />;
  }

  const user = sessionStore.currentUser;
  const roleName = user.isStaff ? sessionStore.adminUser.sessionRole.name : undefined;

  const handleLogout = () => {
    sessionStore.logout();
    navigate('/');
  };

  const handleNavigate = () => {
    // Popover will close automatically
  };

  return (
    <ActionPopover
      trigger={<SiteProfileTrigger user={user} />}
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
