import { AppError } from "@/core/error/app-error";
import { UpdateUserReq } from "@/domain/usermgmt/models/update-user-models";
import { updateUser } from "@/domain/usermgmt/services/users-service";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { UpsertUserForm } from "@/features/admin/upsert-user/form";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { toast } from "sonner";
import { useAdminUserDetailsStore } from "../context";
import { ProfileContext } from "./context";
import { ProfileStore } from "./store";
import { Center } from "@/ui/components/center";
import { Spinner } from "@/ui/components/spinner";
import { EasyRetriableErrorState } from "@/features/shared/components/states/easy-retriable-error-state";
import { Button } from "@/ui/components/button";
import { Edit, X } from "lucide-react";
import type { UserDetails } from "@/domain/usermgmt/models/user-detail";
import { PanelCard } from "@/features/shared/components/card/panel-card";
import { Avatar } from "@/ui/components/avatar/avatar";

export default function ProfilePage() {
    const storeRef = useRef<ProfileStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new ProfileStore();
    }

    return (
        <ProfileContext.Provider value={storeRef.current}>
            <PageInner />
        </ProfileContext.Provider>
    );
}

function PageInner() {
    const parentStore = useAdminUserDetailsStore();
    const formStoreRef = useRef<any>(null);

    const handleEdit = () => {
        parentStore.enterEditMode();
    };

    const handleCancel = () => {
        parentStore.exitEditMode();
    };

    const handleSave = async () => {
        if (formStoreRef.current) {
            await formStoreRef.current.submitForm();
        }
    };

    const handleFormSave = async (data: any) => {
        try {
            const req = new UpdateUserReq({
                userId: parentStore.userId,
                firstName: data.firstName,
                lastName: data.lastName,
                username: data.username,
                email: data.email,
                mobile: data.phone,
                gender: data.gender,
                roleId: data.role.id,
                speciality: data.speciality || null,
                qualification: data.qualification || null,
                registrationNo: data.registrationNo || null,
                careerStartDate: data.careerStartDate || null,
            });

            (await updateUser(req)).getOrThrow();
            toast.success("User profile updated successfully!");

            // Reload user details and exit edit mode
            await parentStore.loadUserDetail();
            parentStore.exitEditMode();
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            toast.error(appError.message);
            throw error;
        }
    };

    return (
        <Observer>
            {() => {
                if (parentStore.userState.isLoading) {
                    return (
                        <Center className="h-full">
                            <Spinner />
                        </Center>
                    );
                }

                if (parentStore.userState.isError) {
                    return (
                        <Center className="h-full">
                            <EasyRetriableErrorState
                                error={AppError.fromAny(parentStore.userState.error)}
                                onClickRetry={() => parentStore.loadUserDetail()}
                            />
                        </Center>
                    );
                }

                if (!parentStore.userDetail) {
                    return <div>No user data available</div>;
                }

                return (
                    <div className="flex flex-col h-full">
                        {/* Action Bar */}
                        <div className="flex justify-end items-center px-6 py-4 border-b bg-surface border-default">
                            {parentStore.editMode ? (
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={handleCancel}
                                    >
                                        <X className="w-4 h-4 mr-2" />
                                        Cancel
                                    </Button>
                                    <Button
                                        size="sm"
                                        onClick={handleSave}
                                    >
                                        Save Changes
                                    </Button>
                                </div>
                            ) : (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleEdit}
                                >
                                    <Edit className="w-4 h-4 mr-2" />
                                    Edit Profile
                                </Button>
                            )}
                        </div>

                        {/* Content */}
                        <AdminScrollableContainer>
                            {parentStore.editMode ? (
                                <UpsertUserForm
                                    data={{
                                        userDetails: parentStore.userDetail,
                                    }}
                                    callbacks={{
                                        onSave: handleFormSave
                                    }}
                                    onStoreReady={(store) => {
                                        formStoreRef.current = store;
                                    }}
                                />
                            ) : (
                                <ProfileViewMode userDetail={parentStore.userDetail} />
                            )}
                        </AdminScrollableContainer>
                    </div>
                );
            }}
        </Observer>
    );
}

function ProfileViewMode({ userDetail }: { userDetail: UserDetails }) {
    return (
        <div className="grid grid-cols-12 gap-6 p-6">
            {/* Profile Picture */}
            <div className="col-span-3">
                <PanelCard className="px-6 py-4">
                    <h3 className="text-lg font-semibold mb-4">Profile Picture</h3>
                    <div className="flex flex-col items-center">
                        <Avatar
                            id={userDetail.id.toString()}
                            name={userDetail.fullName}
                            imageUrl={userDetail.profileUrl}
                            sizeClass="w-32 h-32"
                            textSizeClass="text-4xl"
                            className="rounded border-2 border-default"
                        />
                    </div>
                </PanelCard>
            </div>

            {/* User Information */}
            <div className="col-span-9 space-y-6">
                {/* Basic Information */}
                <PanelCard className="px-6 py-6">
                    <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
                    <div className="grid grid-cols-12 gap-6">
                        <DataField label="Full Name" value={userDetail.fullName} className="col-span-4" />
                        <DataField label="Username" value={userDetail.username} className="col-span-4" />
                        <DataField label="Gender" value={userDetail.gender.label} className="col-span-4" />
                        <DataField label="Email" value={userDetail.email} className="col-span-4" />
                        <DataField label="Phone" value={userDetail.phone?.number || "N/A"} className="col-span-4" />
                        <DataField label="Role" value={userDetail.role.name} className="col-span-4" />
                    </div>
                </PanelCard>

                {/* Professional Information - Only for Doctors */}
                {userDetail.doctorDetails && (
                    <PanelCard className="px-6 py-6">
                        <h3 className="text-lg font-semibold mb-4">Professional Information</h3>
                        <div className="grid grid-cols-12 gap-6">
                            <DataField
                                label="Qualification"
                                value={userDetail.doctorDetails.qualification}
                                className="col-span-4"
                            />
                            <DataField
                                label="Speciality"
                                value={userDetail.doctorDetails.speciality}
                                className="col-span-4"
                            />
                            <DataField
                                label="Registration Number"
                                value={userDetail.doctorDetails.registrationNo}
                                className="col-span-4"
                            />
                            <DataField
                                label="Career Start Date"
                                value={userDetail.doctorDetails.careerStartDate.toLocaleDateString()}
                                className="col-span-4"
                            />
                            <DataField
                                label="Experience"
                                value={`${userDetail.doctorDetails.yearsOfExperience} years`}
                                className="col-span-4"
                            />
                        </div>
                    </PanelCard>
                )}
            </div>
        </div>
    );
}

function DataField({ label, value, className }: { label: string; value: string; className?: string }) {
    return (
        <div className={className}>
            <label className="text-sm font-medium block mb-1 text-secondary">
                {label}
            </label>
            <p className="text-base text-default">
                {value}
            </p>
        </div>
    );
}