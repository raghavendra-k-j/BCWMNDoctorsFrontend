import { formatPhoneSafe } from "@/core/utils/phone-fmt";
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
    AppLayoutRefreshButton,
} from "@/features/common/app-layout";
import { useSessionStore } from "@/features/session/context";
import { changePasswordRoute } from "@/features/shared/routes/auth-routes";
import { BrandTextLogo } from "@/features/shared/components/branding/brand-logo";
import { getUserHomeRoute } from "@/features/shared/routes/shared-routes";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { KeyRound, LogOut, User } from "lucide-react";
import { useTranslation } from "react-i18next";
import { baseNamespace } from "@/i18n/namespaces";
import { useNavigate } from "react-router";
import { usePatientLayoutStore } from "./context";

/**
 * Patient AppBar - Top navigation bar for patient portal
 */
export function PatientAppBar() {
    const { t: tBase } = useTranslation(baseNamespace);
    const layoutStore = usePatientLayoutStore();
    const sessionStore = useSessionStore();
    const navigate = useNavigate();
    const user = sessionStore.currentUser;
    const homeRoute = getUserHomeRoute(user.userType);
    const avatarUrl = serverFileUrlSafe(user.profileUrl);

    const patientId = sessionStore.isLoggedIn && sessionStore.currentUser.isPatient
        ? sessionStore.currentUser.idString
        : null;
    const patientIdLabel = patientId ? `${tBase("labels.patientId")}: ${patientId}` : null;

    const subtitle = patientIdLabel ? (
        <span className="lg:hidden text-[length:var(--appbar-subtitle-font-size)] leading-[var(--appbar-subtitle-line-height)] text-[color:var(--appbar-subtitle-color)] pl-[var(--appbar-subtitle-padding-left)]">
            {patientIdLabel}
        </span>
    ) : null;

    const handleLogout = () => {
        sessionStore.logout();
        navigate(homeRoute);
    };

    return (
        <AppLayoutBar className="shadow-xs px-4">
            <div className="flex min-w-0 flex-1 items-center gap-(--appbar-gap)">
                <AppLayoutHamburgerMenu onToggle={() => layoutStore.openDrawer()} />
                <AppLayoutBranding linkTo={homeRoute} subtitle={subtitle}>
                    <BrandTextLogo className="text-[length:var(--appbar-brand-font-size-patient)] leading-[var(--appbar-brand-line-height-patient)] lg:text-[length:var(--appbar-brand-font-size-patient-lg)] lg:leading-[var(--appbar-brand-line-height-patient-lg)] text-(--appbar-brand-color)" />
                </AppLayoutBranding>
            </div>

            <div className="flex shrink-0 items-center gap-1">
                <AppLayoutRefreshButton ariaLabel={tBase("actions.reloadPage")} />
                <AppLayoutProfileView
                    avatarId={user.idString}
                    avatarName={user.fullName}
                    avatarUrl={avatarUrl}
                    triggerTitle={user.fullNameWithSalutation}
                    triggerSubtitle={patientIdLabel ?? tBase("labels.patient")}
                    ariaLabel={tBase("profile.aria.menu")}
                >
                    <AppLayoutProfilePanel>
                        <AppLayoutProfileHeader
                            avatarId={user.idString}
                            avatarName={user.fullName}
                            avatarUrl={avatarUrl}
                            title={user.fullNameWithSalutation}
                            badge={<AppLayoutProfileBadge icon={User} label={tBase("labels.patient")} />}
                        />

                        <AppLayoutProfileDetails>
                            <AppLayoutProfileDetailRow
                                label={tBase("labels.patientId")}
                                value={formatHashedId(user.idString)}
                                hasDivider={!!user.email || !!user.phone}
                            />
                            {user.email && (
                                <AppLayoutProfileDetailRow
                                    label={tBase("labels.email")}
                                    value={user.email}
                                    hasDivider={!!user.phone}
                                />
                            )}
                            {user.phone && (
                                <AppLayoutProfileDetailRow
                                    label={tBase("labels.phone")}
                                    value={formatPhoneSafe(user.phone) || user.phone}
                                />
                            )}
                        </AppLayoutProfileDetails>

                        <AppLayoutProfileActions>
                            <AppLayoutProfileNavAction
                                icon={User}
                                label={tBase("profile.actions.myProfile")}
                                to={homeRoute}
                            />
                            <AppLayoutProfileNavAction
                                icon={KeyRound}
                                label={tBase("profile.actions.changePassword")}
                                to={changePasswordRoute}
                            />
                            <AppLayoutProfileButtonAction
                                icon={LogOut}
                                label={tBase("actions.logout")}
                                onClick={handleLogout}
                                variant="danger"
                            />
                        </AppLayoutProfileActions>
                    </AppLayoutProfilePanel>
                </AppLayoutProfileView>
            </div>
        </AppLayoutBar>
    );
}
