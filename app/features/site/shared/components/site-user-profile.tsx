import type { CurrentStaffUser } from "@/domain/common/models/current-staff-user";
import type { CurrentUser } from "@/domain/common/models/current-user";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { ProfilePopoverContent } from "@/features/session/components/profile-popover-content";
import { useSessionStore } from "@/features/session/context";
import { getUserHomeRoute } from "@/features/shared/routes/shared-routes";
import { baseNamespace } from "@/i18n/namespaces";
import { serverFileUrl } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { ActionPopover } from "@/ui/components/popover";
import { ChevronDown } from "lucide-react";
import { observer } from "mobx-react-lite";
import type { ButtonHTMLAttributes } from "react";
import { forwardRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

//#region Props
interface SiteUserProfileProps {
  /** When true, disables navigation actions like Dashboard button */
  disableNavigation?: boolean;
}
//#endregion


//#region Trigger Button
/**
 * Trigger button styled for light site header.
 * Clean, professional design with subtle interactions.
 */
const SiteProfileTrigger = forwardRef<
  HTMLButtonElement,
  { user: CurrentUser; ariaLabel: string } & ButtonHTMLAttributes<HTMLButtonElement>
>(({ user, ariaLabel, ...props }, ref) => {
  return (
    <button
      ref={ref}
      type="button"
      {...props}
      className="cursor-pointer flex items-center gap-2.5 rounded-md border border-transparent hover:border-neutral-200 hover:bg-neutral-50 transition-all duration-200 lg:px-2.5 lg:py-1.5"
      aria-label={ariaLabel}
    >
      <Avatar
        id={user.idString}
        name={user.isStaff ? (user as CurrentStaffUser).firstName : user.fullName}
        imageUrl={user.profileUrl ? serverFileUrl(user.profileUrl) : null}
        sizeClass="size-8"
        textSizeClass="text-sm"
        className="ring-1 ring-neutral-200"
      />
      <div className="hidden lg:flex flex-col items-start">
        <span className="text-default font-medium text-sm max-w-[140px] truncate leading-tight">
          {user.fullNameWithSalutation}
        </span>
        <span className="text-tertiary text-xs max-w-[140px] truncate">
          {user.isPatient ? formatHashedId(user.idString) : (user.email || user.identifier)}
        </span>
      </div>
      <ChevronDown className="size-3.5 text-tertiary hidden lg:block" />
    </button>
  );
});
SiteProfileTrigger.displayName = "SiteProfileTrigger";
//#endregion


//#region Login Buttons (Not Used)
/**
 * When user is not logged in, we don't show anything here.
 * Login options are in the navigation menu.
 */
function SiteLoginButtons() {
  return null;
}
//#endregion


//#region Site User Profile
/**
 * User profile component specifically styled for the marketing site header.
 * Shows nothing when not logged in (login options are in the navigation menu),
 * and user avatar with dropdown when logged in.
 * 
 * @param disableNavigation - When true, hides the dashboard/profile action button
 */
export const SiteUserProfile = observer(function SiteUserProfile({
  disableNavigation = false
}: SiteUserProfileProps) {
  const sessionStore = useSessionStore();
  const navigate = useNavigate();
  const { t } = useTranslation(baseNamespace);

  if (!sessionStore.isLoggedIn) {
    return <SiteLoginButtons />;
  }

  const user = sessionStore.currentUser;
  const roleName = user.isStaff ? sessionStore.adminUser.sessionRole.name : undefined;

  const handleLogout = () => {
    const homeRoute = getUserHomeRoute(user.userType);
    sessionStore.logout();
    navigate(homeRoute);
  };

  return (
    <ActionPopover
      trigger={<SiteProfileTrigger user={user} ariaLabel={t('profile.aria.menu')} />}
      side="bottom"
      align="end"
      contentClassName="p-0 shadow-lg rounded-md overflow-hidden"
    >
      <ProfilePopoverContent
        user={user}
        roleName={roleName}
        onLogout={handleLogout}
        disableActions={disableNavigation}
      />
    </ActionPopover>
  );
});
//#endregion
