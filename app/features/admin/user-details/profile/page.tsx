import { formatDate } from "@/core/utils/date-fmt";
import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminSubAppBar, AdminSubAppBarActions, AdminSubAppBarTitle } from "@/features/shared/components/admin-containers/admin-subappbar";
import { UserStatusBadge } from "@/features/shared/components/badges/user-status-badge";
import {
    DetailPanelCard,
    DetailPanelContent,
    DetailPanelHeader,
    DetailPanelTitle,
} from "@/features/shared/components/card/detail-panel-card";
import { Avatar } from "@/ui/components/avatar/avatar";
import { Button } from "@/ui/components/button/button";
import {
    ActionPopover,
    ActionPopoverGroup,
    ActionPopoverItem,
} from "@/ui/components/popover/action-popover";
import { clsx } from "clsx";
import { ChevronDownIcon } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useRef, type ReactNode } from "react";
import { UpsertUserForm } from "../../upsert-user/form";
import type { UpsertFormCallbacks, UpsertFormData, UpsertUserData } from "../../upsert-user/models";
import { useAdminUserDetailsStore } from "../context";
import { UserDetailsProfileContext, useUserDetailsProfileStore } from "./context";
import { UserDetailsProfileStore } from "./store";

export default function ProfilePage() {
    const storeRef = useRef<UserDetailsProfileStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new UserDetailsProfileStore();
    }
    const store = storeRef.current;

    return (
        <UserDetailsProfileContext.Provider value={store}>
            <Observer>
                {() => {
                    if (store.isEditMode) {
                        return <EditModePageInner />;
                    }
                    return <ViewModePageInner />;
                }}
            </Observer>
        </UserDetailsProfileContext.Provider>
    );
}

function EditModePageInner() {
    const store = useAdminUserDetailsStore();
    const profileStore = useUserDetailsProfileStore();

    const data: UpsertFormData = { userDetails: store.userDetails };

    const callbacks: UpsertFormCallbacks = {
        onSave: async (data: UpsertUserData) => {
            profileStore.exitEditMode();
        }
    };

    return (
        <AdminFixedContainer>
            <AdminSubAppBar>
                <AdminSubAppBarTitle>Edit Profile</AdminSubAppBarTitle>
                <AdminSubAppBarActions>
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => profileStore.exitEditMode()}
                    >
                        Cancel
                    </Button>
                    <Button
                        size="sm"
                        onClick={() => profileStore.exitEditMode()}
                    >
                        Save
                    </Button>
                </AdminSubAppBarActions>
            </AdminSubAppBar>
            <AdminScrollableContainer>
                <UpsertUserForm
                    data={data}
                    callbacks={callbacks}
                />
            </AdminScrollableContainer>
        </AdminFixedContainer>
    );
}


function ViewModePageInner() {
    const store = useAdminUserDetailsStore();
    const userDetails = store.userDetails;

    return (
        <AdminScrollableContainer>
            <div className="space-y-4 p-4">
                <ProfileHeaderView />
                {userDetails.doctorDetails && <ProfessionalInformationView />}
            </div>
        </AdminScrollableContainer>
    );
}

function ProfileHeaderView() {
    const store = useAdminUserDetailsStore();
    const profileStore = useUserDetailsProfileStore();
    const userDetails = store.userDetails;

    return (
        <DetailPanelCard>
            <DetailPanelContent className="p-6 flex flex-col md:flex-row gap-6">
                <div className="flex-shrink-0 flex justify-center md:justify-start">
                    <Avatar
                        id={userDetails.id.toString()}
                        name={userDetails.fullName}
                        imageUrl={userDetails.profileUrl || undefined}
                        className="size-64 rounded-lg border-2 border-default object-cover"
                        textSizeClass="text-7xl"
                    />
                </div>
                <div className="flex-1 min-w-0 flex flex-col gap-6">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div className="flex flex-col">
                            <h1 className="text-xl font-semibold text-default truncate">
                                {userDetails.fullName}
                            </h1>
                            <div className="flex flex-wrap items-center gap-2 text-sm text-secondary mt-1 md:mt-0">
                                <span>{userDetails.role.name}</span>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2 md:mt-0">
                            <Button variant="outline" size="sm" onClick={() => profileStore.enterEditMode()}>
                                Edit Profile
                            </Button>
                            <ActionPopover
                                trigger={
                                    <Button variant="outline" size="sm">
                                        More Actions
                                        <ChevronDownIcon className="size-4" />
                                    </Button>
                                }
                            >
                                <ActionPopoverGroup>
                                    <ActionPopoverItem
                                        label={
                                            userDetails.status.isActive
                                                ? "Deactivate Account"
                                                : "Activate Account"
                                        }
                                    />
                                    <ActionPopoverItem
                                        label="Delete Account"
                                        variant="destructive"
                                    />
                                </ActionPopoverGroup>
                            </ActionPopover>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <DataItem label="First Name" value={userDetails.firstName} />
                        <DataItem label="Last Name" value={userDetails.lastName} />
                        <DataItem label="Username" value={userDetails.username} />
                        <DataItem label="Gender" value={userDetails.gender.label} />
                        <DataItem label="Phone" value={userDetails.phone?.formatted} />
                        <DataItem label="Email" value={userDetails.email} />
                        <DataItem label="Role" value={userDetails.role.name} />
                        <DataItem
                            label="Status"
                            value={<UserStatusBadge status={userDetails.status} />}
                        />
                        {userDetails.statusReason && (
                            <DataItem label="Status Reason" value={userDetails.statusReason} />
                        )}
                    </div>
                </div>
            </DetailPanelContent>
        </DetailPanelCard>
    );
}

function ProfessionalInformationView({ className }: { className?: string }) {
    const store = useAdminUserDetailsStore();
    const userDetail = store.userDetails;
    const doctorDetails = userDetail.doctorDetails!;

    return (
        <DetailPanelCard className={className}>
            <DetailPanelHeader>
                <DetailPanelTitle>Professional Information</DetailPanelTitle>
            </DetailPanelHeader>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-4">
                <DataItem label="Qualifications" value={doctorDetails.qualification} />
                <DataItem label="Specialities" value={doctorDetails.speciality} />
                <DataItem
                    label="Registration Number"
                    value={doctorDetails.registrationNo}
                />
                <DataItem
                    label="Career Start Date"
                    value={formatDate(doctorDetails.careerStartDate)}
                />
                <DataItem
                    label="Experience"
                    value={`${doctorDetails.yearsOfExperience} years`}
                />
            </div>
        </DetailPanelCard>
    );
}

function DataItem({
    label,
    value,
    valueClassName,
}: {
    label: ReactNode;
    value: ReactNode;
    valueClassName?: string;
}) {
    return (
        <div>
            <label className="text-sm font-medium block text-secondary">
                {label}
            </label>
            <p className={clsx("text-base text-default break-words", valueClassName)}>
                {value == null || value === "" ? "-" : value}
            </p>
        </div>
    );
}
