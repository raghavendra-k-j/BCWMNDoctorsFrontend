/**
 * Admin App Bar - Top navigation with brand profile
 */
import { formatPhoneSafe } from "@/core/utils/phone-fmt";
import type { CurrentStaffUser } from "@/domain/common/models/current-staff-user";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import {
    AppLayoutBar,
    AppLayoutBranding,
    AppLayoutHamburgerMenu,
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
import { useOptionalInAppMeetingStore } from "@/features/meeting/in-app";
import { CallPhase } from "@/features/meeting/models";
import { useSessionStore } from "@/features/session/context";
import { BrandTextLogo } from "@/features/shared/components/branding/brand-logo";
import { changePasswordRoute } from "@/features/shared/routes/auth-routes";
import { adminMyProfileRoute } from "@/features/shared/routes/admin-routes";
import { getUserHomeRoute } from "@/features/shared/routes/shared-routes";
import { baseNamespace } from "@/i18n/namespaces";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { useConfirmDialog } from "@/ui/components/alert-dialog/use-confirm-dialog";
import { Briefcase, KeyRound, LogOut, ShieldUser, Stethoscope, User } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { AppBarMeetingIndicator } from "./appbar-meeting-indicator";
import { useAdminLayoutStore } from "./context";

function getRoleIcon(user: CurrentStaffUser) {
    if (user.sessionRole.isSuperAdmin) {
        return ShieldUser;
    }
    if (user.sessionRole.type.isDoctor) {
        return Stethoscope;
    }
    return Briefcase;
}

export function AdminAppBar() {
    const sessionStore = useSessionStore();
    const layoutStore = useAdminLayoutStore();
    const navigate = useNavigate();
    const { t } = useTranslation(baseNamespace);
    const { confirm, ConfirmDialogComponent } = useConfirmDialog();
    const inAppStore = useOptionalInAppMeetingStore();

    return (
        <>
            <Observer>
                {() => {
                    const adminUser = sessionStore.adminUser;
                    const homeRoute = getUserHomeRoute(adminUser.userType);
                    const RoleIcon = getRoleIcon(adminUser);
                    const avatarUrl = serverFileUrlSafe(adminUser.profileUrl);

                    const handleLogout = async () => {
                        const isInActiveCall = inAppStore?.callPhase === CallPhase.CALL_ROOM;

                        if (isInActiveCall) {
                            const confirmed = await confirm({
                                title: t("logoutWarning.title"),
                                description: t("logoutWarning.description"),
                                confirmLabel: t("logoutWarning.confirmLabel"),
                                cancelLabel: t("logoutWarning.cancelLabel"),
                                variant: "destructive"
                            });

                            if (!confirmed) {
                                return;
                            }

                            await inAppStore?.leaveActiveCall();
                            inAppStore?.close();
                        }

                        sessionStore.logout();
                        navigate(homeRoute);
                    };

                    return (
                        <AppLayoutBar>
                            <div className="flex min-w-0 flex-1 items-center gap-(--appbar-gap)">
                                <AppLayoutHamburgerMenu onToggle={() => layoutStore.openDrawer()} />
                                <AppLayoutBranding linkTo={homeRoute}>
                                    <BrandTextLogo className="text-[length:var(--appbar-brand-font-size)] lg:text-[length:var(--appbar-brand-font-size-lg)] text-(--appbar-brand-color)" />
                                </AppLayoutBranding>
                            </div>

                            <div className="flex shrink-0 items-center gap-(--appbar-gap)">
                                <AppBarMeetingIndicator />
                                <AppLayoutProfileView
                                    avatarId={adminUser.idString}
                                    avatarName={adminUser.firstName}
                                    avatarUrl={avatarUrl}
                                    triggerTitle={adminUser.fullNameWithSalutation}
                                    triggerSubtitle={(
                                        <span className="inline-flex items-center gap-[var(--profile-trigger-role-gap)]">
                                            <RoleIcon className="size-[var(--profile-trigger-role-icon-size)] shrink-0" />
                                            <span>{adminUser.sessionRole.name}</span>
                                        </span>
                                    )}
                                    ariaLabel={t("profile.aria.menu")}
                                >
                                    <AppLayoutProfilePanel>
                                        <AppLayoutProfileHeader
                                            avatarId={adminUser.idString}
                                            avatarName={adminUser.firstName}
                                            avatarUrl={avatarUrl}
                                            title={adminUser.fullNameWithSalutation}
                                            badge={<AppLayoutProfileBadge icon={RoleIcon} label={adminUser.sessionRole.name} />}
                                        />

                                        <AppLayoutProfileDetails>
                                            <AppLayoutProfileDetailRow
                                                label={t("labels.staffId")}
                                                value={formatHashedId(adminUser.idString)}
                                                hasDivider={!!adminUser.email || !!adminUser.phone}
                                            />
                                            {adminUser.email && (
                                                <AppLayoutProfileDetailRow
                                                    label={t("labels.email")}
                                                    value={adminUser.email}
                                                    hasDivider={!!adminUser.phone}
                                                />
                                            )}
                                            {adminUser.phone && (
                                                <AppLayoutProfileDetailRow
                                                    label={t("labels.phone")}
                                                    value={formatPhoneSafe(adminUser.phone) || adminUser.phone}
                                                />
                                            )}
                                        </AppLayoutProfileDetails>

                                        <AppLayoutProfileActions>
                                            <AppLayoutProfileNavAction
                                                icon={User}
                                                label={t("profile.actions.myProfile")}
                                                to={adminMyProfileRoute}
                                            />
                                            <AppLayoutProfileNavAction
                                                icon={KeyRound}
                                                label={t("profile.actions.changePassword")}
                                                to={changePasswordRoute}
                                            />
                                            <AppLayoutProfileButtonAction
                                                icon={LogOut}
                                                label={t("actions.logout")}
                                                onClick={handleLogout}
                                                variant="danger"
                                            />
                                        </AppLayoutProfileActions>
                                    </AppLayoutProfilePanel>
                                </AppLayoutProfileView>
                            </div>
                        </AppLayoutBar>
                    );
                }}
            </Observer>
            <ConfirmDialogComponent />
        </>
    );
}
