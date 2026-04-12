import { formatPhoneSafe } from "@/core/utils/phone-fmt";
import type { CurrentStaffUser } from "@/domain/common/models/current-staff-user";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import {
  AppLayoutProfileActions,
  AppLayoutProfileBadge,
  AppLayoutProfileButtonAction,
  AppLayoutProfileDetailRow,
  AppLayoutProfileDetails,
  AppLayoutProfileHeader,
  AppLayoutProfileNavAction,
  AppLayoutProfilePanel,
  AppLayoutProfileView,
} from "@/features/common/app-layout";
import { useSessionStore } from "@/features/session/context";
import { changePasswordRoute } from "@/features/shared/routes/auth-routes";
import { adminHomeRoute, adminMyProfileRoute } from "@/features/shared/routes/admin-routes";
import { getUserHomeRoute } from "@/features/shared/routes/shared-routes";
import { baseNamespace } from "@/i18n/namespaces";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { KeyRound, LayoutDashboard, LogOut, User } from "lucide-react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

interface SiteUserProfileProps {
  disableNavigation?: boolean;
}

export const SiteUserProfile = observer(function SiteUserProfile({
  disableNavigation = false
}: SiteUserProfileProps) {
  const sessionStore = useSessionStore();
  const navigate = useNavigate();
  const { t } = useTranslation(baseNamespace);

  if (!sessionStore.isLoggedIn) {
    return null;
  }

  const user = sessionStore.currentUser;
  const homeRoute = getUserHomeRoute(user.userType);
  const avatarName = user.isStaff ? (user as CurrentStaffUser).firstName : user.fullName;
  const avatarUrl = serverFileUrlSafe(user.profileUrl);
  const roleName = user.isStaff ? sessionStore.adminUser.sessionRole.name : undefined;
  const roleLabel = user.isStaff ? (roleName || t("labels.staff")) : t("labels.patient");
  const triggerSubtitle = user.isPatient ? formatHashedId(user.idString) : (user.email || user.identifier);
  const idLabel = user.isStaff ? t("labels.staffId") : t("labels.patientId");
  const profileRoute = user.isStaff ? adminMyProfileRoute : homeRoute;
  const dashboardRoute = user.isStaff ? adminHomeRoute : null;

  const handleLogout = () => {
    sessionStore.logout();
    navigate(homeRoute);
  };

  return (
    <AppLayoutProfileView
      avatarId={user.idString}
      avatarName={avatarName}
      avatarUrl={avatarUrl}
      triggerTitle={user.fullNameWithSalutation}
      triggerSubtitle={triggerSubtitle}
      ariaLabel={t("profile.aria.menu")}
      theme="light"
    >
      <AppLayoutProfilePanel>
        <AppLayoutProfileHeader
          avatarId={user.idString}
          avatarName={avatarName}
          avatarUrl={avatarUrl}
          title={user.fullNameWithSalutation}
          badge={<AppLayoutProfileBadge label={roleLabel} />}
        />
        <AppLayoutProfileDetails>
          <AppLayoutProfileDetailRow
            label={idLabel}
            value={formatHashedId(user.idString)}
            hasDivider={!!user.email || !!user.phone}
          />
          {user.email && (
            <AppLayoutProfileDetailRow
              label={t("labels.email")}
              value={user.email}
              hasDivider={!!user.phone}
            />
          )}
          {user.phone && (
            <AppLayoutProfileDetailRow
              label={t("labels.phone")}
              value={formatPhoneSafe(user.phone) || user.phone}
            />
          )}
        </AppLayoutProfileDetails>
        <AppLayoutProfileActions>
          {!disableNavigation && (
            <AppLayoutProfileNavAction
              icon={User}
              label={t("profile.actions.myProfile")}
              to={profileRoute}
            />
          )}
          {!disableNavigation && dashboardRoute && (
            <AppLayoutProfileNavAction
              icon={LayoutDashboard}
              label={t("profile.actions.dashboard", { defaultValue: "Dashboard" })}
              to={dashboardRoute}
            />
          )}
          {!disableNavigation && (
            <AppLayoutProfileNavAction
              icon={KeyRound}
              label={t("profile.actions.changePassword", { defaultValue: "Change Password" })}
              to={changePasswordRoute}
            />
          )}
          <AppLayoutProfileButtonAction
            icon={LogOut}
            label={t("actions.logout")}
            onClick={handleLogout}
            variant="danger"
          />
        </AppLayoutProfileActions>
      </AppLayoutProfilePanel>
    </AppLayoutProfileView>
  );
});
