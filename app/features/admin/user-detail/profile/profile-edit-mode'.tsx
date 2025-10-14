import { AppError } from "@/core/error/app-error";
import { Gender } from "@/domain/common/models/gender";
import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { EasyRetriableErrorState } from "@/features/shared/components/states/easy-retriable-error-state";
import { Button } from "@/ui/components/button";
import { Center } from "@/ui/components/center";
import { SelectField } from "@/ui/components/select-field";
import { Spinner } from "@/ui/components/spinner";
import { TextField } from "@/ui/components/text-field";
import { Observer } from "mobx-react-lite";
import { Camera } from "lucide-react";
import { createContext, useContext, useRef } from "react";
import { useAdminUserProfileStore } from "./context";
import { AdminUserProfileEditStore } from "./edit-store";
import { ProfilePhotoUploadDialog } from "../components/profile-photo-upload-dialog";

const AdminUserProfileEditContext = createContext<AdminUserProfileEditStore | null>(null);

const useAdminUserProfileEditStore = () => {
    const store = useContext(AdminUserProfileEditContext);
    if (!store) {
        throw new Error("useAdminUserProfileEditStore must be used within a AdminUserProfileEditContext.Provider");
    }
    return store;
};

export function ProfileEditMode() {
    const parentStore = useAdminUserProfileStore();
    const storeRef = useRef<AdminUserProfileEditStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AdminUserProfileEditStore({ parentStore });
    }
    return (
        <AdminUserProfileEditContext.Provider value={storeRef.current}>
            <EditInner />
        </AdminUserProfileEditContext.Provider>
    );
}

function EditInner() {
    const store = useAdminUserProfileEditStore();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        store.submitForm();
    };

    const handleCancel = () => {
        store.parentStore.exitEditMode();
    };

    return (
        <Observer>
            {() => {
                if (store.initLoadState.isLoaded) {
                    return (
                        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto">
                            <div className="flex justify-end gap-2 mb-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleCancel}
                                    disabled={store.submitState.isLoading}
                                >
                                    Cancel
                                </Button>
                                <SaveButton
                                    text={store.submitState.isLoading ? "Saving..." : "Save Changes"}
                                    type="submit"
                                    loading={store.submitState.isLoading}
                                    disabled={store.submitState.isLoading}
                                />
                            </div>
                            <EditForm />
                        </form>
                    );
                }
                else if (store.initLoadState.isError) {
                    const appError = AppError.fromAny(store.initLoadState.error);
                    return (
                        <div className="p-6">
                            <EasyRetriableErrorState
                                error={appError}
                                onClickRetry={() => store.loadData()}
                            />
                        </div>
                    );
                }
                return (
                    <div className="p-6">
                        <Center><Spinner /></Center>
                    </div>
                );
            }}
        </Observer>
    );
}

function EditForm() {
    const store = useAdminUserProfileEditStore();
    return (
        <>
            {/* Profile Photo Section */}
            <div className="bg-surface shadow-sm p-6 rounded mb-6">
                <div className="flex items-center gap-6">
                    <div className="relative">
                        <Observer>
                            {() => (
                                <>
                                    {store.userDetail.profileUrl ? (
                                        <img
                                            src={store.userDetail.profileUrl}
                                            alt={store.userDetail.fullName}
                                            className="size-24 rounded-full object-cover border-2 border-neutral-200"
                                        />
                                    ) : (
                                        <div className="size-24 rounded-full bg-primary-100 flex items-center justify-center border-2 border-neutral-200">
                                            <span className="text-2xl font-semibold text-primary-700">
                                                {store.userDetail.firstName[0]}{store.userDetail.lastName?.[0] || ""}
                                            </span>
                                        </div>
                                    )}
                                </>
                            )}
                        </Observer>
                    </div>
                    <div className="flex-1">
                        <h3 className="text-sm font-medium text-strong mb-1">Profile Photo</h3>
                        <p className="text-sm text-muted-foreground mb-3">
                            Upload a professional photo for the user profile
                        </p>
                        <Observer>
                            {() => (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => store.openPhotoUploadDialog()}
                                >
                                    <Camera className="size-4" />
                                    {store.userDetail.profileUrl ? "Change Photo" : "Upload Photo"}
                                </Button>
                            )}
                        </Observer>
                    </div>
                </div>
            </div>

            {/* Profile Photo Upload Dialog */}
            <Observer>
                {() => (
                    <ProfilePhotoUploadDialog
                        open={store.isPhotoUploadDialogOpen}
                        onOpenChange={(open) => {
                            if (!open) {
                                store.closePhotoUploadDialog();
                            }
                        }}
                        onUpload={async (blob) => await store.handlePhotoUpload(blob)}
                        currentPhotoUrl={store.userDetail.profileUrl}
                    />
                )}
            </Observer>

            {/* Profile Information Form */}
            <div className="bg-surface shadow-sm p-6 rounded grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-6">
            <TextField
                label="First Name"
                required
                field={store.firstName}
                placeholder="Enter first name"
            />
            <TextField
                label="Last Name"
                required
                field={store.lastName}
                placeholder="Enter last name"
            />
            <TextField
                label="Username"
                required
                field={store.username}
                placeholder="Enter username"
            />
            <SelectField
                label="Gender"
                required
                field={store.gender}
                placeholder="Select gender"
                options={[Gender.FEMALE, Gender.MALE, Gender.OTHER]}
                valueGetter={(v: Gender | null) => v?.value || ""}
                valueSetter={(value: string) => value === "" ? null : Gender.fromValue(value)}
                optionValueGetter={(g: Gender) => g.value}
                optionLabelGetter={(g: Gender) => g.label}
                clearable={true}
            />
            <TextField
                label="Email"
                required
                field={store.email}
                placeholder="Enter email address"
                type="email"
            />
            <TextField
                label="Mobile Number"
                required
                field={store.mobile}
                placeholder="Enter mobile number"
            />
            <SelectField
                label="Role"
                required
                field={store.role}
                placeholder="Select role"
                options={store.roles}
                valueGetter={(r: RoleLookupItem | null) => r?.id ?? ""}
                valueSetter={(value: number) => {
                    const role = store.roles.find(r => r.id === Number(value));
                    return role || null;
                }}
                optionValueGetter={(r: RoleLookupItem) => r.id}
                optionLabelGetter={(r: RoleLookupItem) => r.name}
                clearable={true}
            />
            <Observer>
                {() => {
                    if (!store.isDoctorRoleSelected) {
                        return null;
                    }
                    return (
                        <>
                            <TextField
                                label="Qualification"
                                required
                                field={store.qualification}
                                placeholder="Enter qualification"
                            />
                            <TextField
                                label="Speciality"
                                required
                                field={store.speciality}
                                placeholder="Enter speciality"
                            />
                            <TextField
                                label="Registration Number"
                                required
                                field={store.registrationNo}
                                placeholder="Enter registration number"
                            />
                            <TextField
                                label="Career Start Date"
                                required
                                field={store.careerStartDate}
                                placeholder="Enter career start date"
                                type="date"
                            />
                        </>
                    );
                }}
            </Observer>
            </div>
        </>
    );
}
