// import { AppError } from "@/core/error/app-error";
// import { Gender } from "@/domain/common/models/gender";
// import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
// import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
// import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
// import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
// import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
// import { SaveButton } from "@/features/shared/components/button/save-button";
// import { EasyRetriableErrorState } from "@/features/shared/components/states/easy-retriable-error-state";
// import { adminUsersListRoute } from "@/features/shared/routes/admin-routes";
// import { Center } from "@/ui/components/center";
// import { SelectField } from "@/ui/components/select-field";
// import { Spinner } from "@/ui/components/spinner";
// import { TextField } from "@/ui/components/text-field";
// import { UserPlus, Users } from "lucide-react";
// import { Observer } from "mobx-react-lite";
// import { useRef } from "react";
// import { useNavigate } from "react-router";
// import { PanelCard } from "@/features/shared/components/card/panel-card";
// import { UpsertUserContext, useUpsertUserStore } from "./context";
// import { UpsertUserStore, type UpsertUserData, type UpsertUserCallbacks } from "./store";
// import { ImageCropperDialog } from "@/features/shared/components/image-cropper/image-cropper-dialog";

import { useRef } from "react";
import type { UpsertFormCallbacks, UpsertFormData } from "./models";
import { UpsertUserStore } from "./store";
import { UpsertUserContext, useUpsertUserStore } from "./context";
import { PanelCard } from "@/features/shared/components/card/panel-card";
import { cn } from "@/ui/utils/cn";
import { TextField } from "@/ui/components/text-field";
import { SelectField } from "@/ui/components/select-field";
import { Gender } from "@/domain/common/models/gender";
import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
import { Observer } from "mobx-react-lite";
import { useDropzone } from "react-dropzone";
import { ImageCropperDialog } from "@/features/shared/components/image-cropper/image-cropper-dialog";
import { Upload, X } from "lucide-react";
import { Button } from "@/ui/components/button";
import { toast } from "sonner";

// export interface UpsertUserFormProps {
//     callbacks: UpsertUserCallbacks;
//     initialData?: Partial<UpsertUserData>;
//     isEditMode?: boolean;
//     title?: string;
//     showHeader?: boolean;
// }

// export function UpsertUserForm({
//     callbacks,
//     initialData,
//     isEditMode = false,
//     title = isEditMode ? "Edit User" : "New User",
//     showHeader = true
// }: UpsertUserFormProps) {
//     const storeRef = useRef<UpsertUserStore | null>(null);

//     if (!storeRef.current) {
//         storeRef.current = new UpsertUserStore(callbacks, initialData, isEditMode);
//     }

//     return (
//         <UpsertUserContext.Provider value={storeRef.current}>
//             <FormInner title={title} showHeader={showHeader} />
//         </UpsertUserContext.Provider>
//     );
// }

// function FormInner({ title, showHeader }: { title: string; showHeader: boolean }) {
//     const store = useUpsertUserStore();

//     const handleSubmit = async (e: React.FormEvent) => {
//         e.preventDefault();
//         await store.submitForm();
//     };

//     return (
//         <AdminFixedMain asChild>
//             <form onSubmit={handleSubmit}>
//                 {showHeader && <Header title={title} />}
//                 <AdminScrollableContainer className="p-6">
//                     <Observer>
//                         {() => {
//                             if (store.initLoadState.isLoaded) {
//                                 return <UserForm />;
//                             }
//                             else if (store.initLoadState.isError) {
//                                 const appError = AppError.fromAny(store.initLoadState.error);
//                                 return (<EasyRetriableErrorState
//                                     error={appError}
//                                     onClickRetry={() => store.loadInitData()}
//                                 />);
//                             }
//                             return (<Center><Spinner /></Center>);
//                         }}
//                     </Observer>
//                 </AdminScrollableContainer>
//             </form>
//         </AdminFixedMain>
//     );
// }

// function Header({ title }: { title: string }) {
//     const store = useUpsertUserStore();
//     const navigate = useNavigate();

//     return (<AdminPageHeaderBar>
//         <AdminTitleGroup>
//             <AdminPageCrumb
//                 title="Users"
//                 variant="inactive"
//                 to={adminUsersListRoute}
//                 icon={Users}
//             />
//             <AdminPageCrumbSeparator />
//             <AdminPageCrumb
//                 title={title}
//                 variant="active"
//                 icon={UserPlus}
//             />
//         </AdminTitleGroup>
//         <Observer>
//             {() => (
//                 <SaveButton
//                     text="Save"
//                     type="submit"
//                     loading={store.submitState.isLoading}
//                     disabled={store.submitState.isLoading}
//                 />
//             )}
//         </Observer>
//     </AdminPageHeaderBar>);
// }

// function UserForm() {
//     const store = useUpsertUserStore();

//     return (<>
//         <div className="grid grid-cols-12 gap-6">
//             <ProfilePictureCard />
//             <div className="col-span-9">
//                 <BasicInformationCard />
//                 <ProfessionalInformationCard />
//             </div>
//         </div>
//         <ImageCropperDialog
//             open={store.cropperOpen}
//             onOpenChange={store.closeCropper}
//             image={store.selectedImage}
//             aspectRatio={1}
//             onCropComplete={store.handleCropComplete}
//         />
//     </>);
// }

// function ProfilePictureCard() {
//     const store = useUpsertUserStore();
//     return (
//         <PanelCard className="col-span-3 p-6 self-start">
//             <h3 className="text-lg font-semibold mb-4">Profile Picture</h3>
//             <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
//                 <p>Upload Profile Picture</p>
//                 <input
//                     type="file"
//                     accept="image/*"
//                     className="mt-2"
//                     onChange={store.handleFileSelect}
//                 />
//             </div>
//         </PanelCard>
//     );
// }

// function BasicInformationCard() {
//     const store = useUpsertUserStore();
//     return (
//         <PanelCard className="p-6 mb-6">
//             <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-6">
//                 <TextField
//                     label="First Name"
//                     required
//                     field={store.firstName}
//                     placeholder="Enter first name"
//                 />
//                 <TextField
//                     label="Last Name"
//                     required
//                     field={store.lastName}
//                     placeholder="Enter last name"
//                 />
//                 <TextField
//                     label="Username"
//                     required
//                     field={store.username}
//                     placeholder="Enter username"
//                 />
//                 <SelectField
//                     label="Gender"
//                     required
//                     field={store.gender}
//                     placeholder="Select gender"
//                     options={[Gender.FEMALE, Gender.MALE, Gender.OTHER]}
//                     valueGetter={(v: Gender | null) => v?.value || ""}
//                     valueSetter={(value: string) => value === "" ? null : Gender.fromValue(value)}
//                     optionValueGetter={(g: Gender) => g.value}
//                     optionLabelGetter={(g: Gender) => g.label}
//                     clearable={true}
//                 />
//                 <TextField
//                     label="Email"
//                     required
//                     field={store.email}
//                     placeholder="Enter email address"
//                     type="email"
//                 />
//                 <TextField
//                     label="Mobile Number"
//                     required
//                     field={store.mobile}
//                     placeholder="Enter mobile number"
//                 />
//                 {!store.isEditMode && (
//                     <TextField
//                         label="Password"
//                         required
//                         field={store.password}
//                         placeholder="Enter password"
//                         type="password"
//                     />
//                 )}
//                 <SelectField
//                     label="Role"
//                     required
//                     field={store.role}
//                     placeholder="Select role"
//                     options={store.roles}
//                     valueGetter={(r: RoleLookupItem | null) => r?.id ?? ""}
//                     valueSetter={(value: number) => {
//                         const role = store.roles.find(r => r.id === Number(value));
//                         return role || null;
//                     }}
//                     optionValueGetter={(r: RoleLookupItem) => r.id}
//                     optionLabelGetter={(r: RoleLookupItem) => r.name}
//                     clearable={true}
//                 />
//             </div>
//         </PanelCard>
//     );
// }

// function ProfessionalInformationCard() {
//     const store = useUpsertUserStore();
//     return (
//         <Observer>
//             {() => {
//                 if (!store.isDoctorRoleSelected) {
//                     return null;
//                 }
//                 return (
//                     <PanelCard className="p-6">
//                         <h3 className="text-lg font-semibold mb-4">Professional Information</h3>
//                         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-6">
//                             <TextField
//                                 label="Qualification"
//                                 required
//                                 field={store.qualification}
//                                 placeholder="Enter qualification"
//                             />
//                             <TextField
//                                 label="Speciality"
//                                 required
//                                 field={store.speciality}
//                                 placeholder="Enter speciality"
//                             />
//                             <TextField
//                                 label="Registration Number"
//                                 required
//                                 field={store.registrationNo}
//                                 placeholder="Enter registration number"
//                             />
//                             <TextField
//                                 label="Career Start Date"
//                                 required
//                                 field={store.careerStartDate}
//                                 placeholder="Enter career start date"
//                                 type="date"
//                             />
//                             <TextField
//                                 label="Experience"
//                                 field={store.experience}
//                                 disabled
//                             />
//                         </div>
//                     </PanelCard>
//                 );
//             }}
//         </Observer>
//     );
// }


export type UpsertUserFormProps = {
    data: UpsertFormData;
    callbacks: UpsertFormCallbacks;
    containerClassName?: string;
}

export function UpsertUserForm({ data, callbacks, containerClassName, onStoreReady }: UpsertUserFormProps & { onStoreReady?: (store: UpsertUserStore) => void }) {
    const storeRef = useRef<UpsertUserStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new UpsertUserStore({
            data,
            callbacks,
        });
        if (onStoreReady) {
            onStoreReady(storeRef.current);
        }
    }
    return (
        <UpsertUserContext.Provider value={storeRef.current}>
            <FormContent containerClassName={containerClassName} />
        </UpsertUserContext.Provider>
    );
}

function FormContent({ containerClassName }: { containerClassName?: string }) {
    const store = useUpsertUserStore();
    return (<div className={cn("grid grid-cols-12 gap-6 p-6", containerClassName)}>
        <div className="col-span-3">
            <ProfilePictureView />
        </div>
        <div className="col-span-9 space-y-6">
            <BasicInformationView />
            <ProfessionalInformationView />
        </div>
    </div>);
}

function ProfilePictureView() {
    const store = useUpsertUserStore();

    const onDrop = (acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (file) {
            store.handleFileSelect(file);
        }
    };

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp']
        },
        maxFiles: 1,
        maxSize: 5 * 1024 * 1024, // 5MB
        multiple: false,
        onDropRejected: (fileRejections) => {
            const rejection = fileRejections[0];
            if (rejection) {
                const error = rejection.errors[0];
                if (error.code === 'file-too-large') {
                    toast.error('File is too large. Maximum size is 5MB.');
                } else if (error.code === 'file-invalid-type') {
                    toast.error('Invalid file type. Please upload an image file.');
                }
            }
        }
    });

    const handleRemoveImage = () => {
        store.profilePicture.value = null;
    };

    return (
        <Observer>
            {() => (
                <>
                    <PanelCard className="px-6 py-4">
                        <h3 className="text-lg font-semibold mb-4">Profile Picture</h3>
                        <div className="flex flex-col items-center">
                            {store.profilePicture.value ? (
                                <div className="relative">
                                    <div className="w-32 h-32 rounded overflow-hidden mb-4 border-2 border-default">
                                        <img
                                            src={URL.createObjectURL(store.profilePicture.value)}
                                            alt="Profile"
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <Button
                                        variant="destructive"
                                        size="icon"
                                        className="absolute -top-2 -right-2 w-7 h-7"
                                        onClick={handleRemoveImage}
                                    >
                                        <X className="w-4 h-4" />
                                    </Button>
                                </div>
                            ) : (
                                <div
                                    {...getRootProps()}
                                    className={cn(
                                        "w-full border-2 border-dashed p-6 cursor-pointer transition-colors",
                                        isDragActive
                                            ? "bg-primary/5 border-primary"
                                            : "hover:bg-neutral-50 border-default"
                                    )}
                                    style={{ borderRadius: 'var(--input-radius)' }}
                                >
                                    <input {...getInputProps()} />
                                    <div className="flex flex-col items-center justify-center text-center">
                                        <Upload className="w-12 h-12 mb-2 text-secondary" />
                                        <p className="text-sm font-medium mb-1 text-default">
                                            {isDragActive ? "Drop image here" : "Upload profile picture"}
                                        </p>
                                        <p className="text-xs text-secondary">
                                            Drag & drop or click to browse
                                        </p>
                                        <p className="text-xs mt-1 text-tertiary">
                                            JPG, PNG, GIF, WEBP (max 5MB)
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </PanelCard>

                    <ImageCropperDialog
                        open={store.cropperOpen}
                        onOpenChange={(open) => {
                            if (!open) {
                                store.closeCropper();
                            }
                        }}
                        image={store.selectedImage}
                        aspectRatio={1}
                        onCropComplete={store.handleCropComplete}
                    />
                </>
            )}
        </Observer>
    );
}


function BasicInformationView() {
    const store = useUpsertUserStore();
    return (<PanelCard className="px-6 py-6">
        <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
        <div className="grid grid-cols-12 gap-6">
            <TextField
                placeholder="Enter first name"
                className="col-span-4"
                required={true}
                label="First name"
                field={store.firstName}
            />
            <TextField
                placeholder="Enter last name"
                className="col-span-4"
                required={true}
                label="Last name"
                field={store.lastName}
            />
            <TextField
                placeholder="Enter username"
                className="col-span-4"
                required={true}
                label="Username"
                field={store.username}
            />
            <SelectField
                label="Gender"
                required
                className="col-span-4"
                field={store.gender}
                placeholder="Select gender"
                options={[Gender.MALE, Gender.FEMALE, Gender.OTHER]}
                valueGetter={(v: Gender | null) => v?.value || ""}
                valueSetter={(value: string) => value === "" ? null : Gender.fromValue(value)}
                optionValueGetter={(g: Gender) => g.value}
                optionLabelGetter={(g: Gender) => g.label}
                clearable={true}
            />
            <TextField
                placeholder="Enter email address"
                className="col-span-4"
                required={true}
                label="Email"
                field={store.email}
                type="email"
            />
            <TextField
                placeholder="Enter mobile number"
                className="col-span-4"
                required={true}
                label="Mobile"
                field={store.phone}
                type="tel"
            />
            <Observer>
                {() => (
                    <SelectField
                        label="Role"
                        required
                        className="col-span-4"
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
                )}
            </Observer>
            {!store.isEditMode && (
                <TextField
                    placeholder="Enter password"
                    className="col-span-4"
                    required={true}
                    label="Password"
                    field={store.password}
                    type="password"
                />
            )}
        </div>
    </PanelCard>);
}

function ProfessionalInformationView() {
    const store = useUpsertUserStore();
    return (<Observer>
        {() => {
            if (!store.isDoctorRoleSelected) {
                return null;
            }
            return (
                <PanelCard className="px-6 py-6">
                    <h3 className="text-lg font-semibold mb-4">Professional Information</h3>
                    <div className="grid grid-cols-12 gap-6">
                        <TextField
                            placeholder="Enter qualification"
                            className="col-span-4"
                            required={true}
                            label="Qualification"
                            field={store.qualification}
                        />
                        <TextField
                            placeholder="Enter speciality"
                            className="col-span-4"
                            required={true}
                            label="Speciality"
                            field={store.speciality}
                        />
                        <TextField
                            placeholder="Enter registration number"
                            className="col-span-4"
                            required={true}
                            label="Registration Number"
                            field={store.registrationNo}
                        />
                        <TextField
                            placeholder="Select career start date"
                            className="col-span-4"
                            required={true}
                            label="Career Start Date"
                            field={store.careerStartDate}
                            type="date"
                        />
                        <TextField
                            placeholder="Experience"
                            className="col-span-4"
                            label="Experience"
                            field={store.experience}
                            disabled={true}
                        />
                    </div>
                </PanelCard>
            );
        }}
    </Observer>);
}