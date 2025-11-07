import { Gender } from "@/domain/common/models/gender";
import type { StaffDetails } from "@/domain/usermgmt/models/staff-details";
import {
    DetailPanelCard,
    DetailPanelContent,
    DetailPanelHeader,
    DetailPanelTitle,
} from "@/features/shared/components/card/detail-panel-card";
import { ImageCropperDialog } from "@/features/shared/components/image-cropper";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Button } from "@/ui/components/button";
import { DateField } from "@/ui/components/date-field/date-field";
import { PhoneField } from "@/ui/components/phone-field";
import { SelectField } from "@/ui/components/select-field";
import { TextField } from "@/ui/components/text-field";
import { emailFormatter, personNameFormatter, usernameFormatter } from "@/ui/input-formatters/identity-formatters";
import { cn } from "@/ui/utils/cn";
import { UserCircle } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useState, type ReactNode } from "react";
import { useDropzone } from "react-dropzone";
import { useBlocker } from "react-router-dom";
import { StaffUpsertContext, useStaffUpsertStore } from "./context";
import type { StaffUpsertStore } from "./store";
import type { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import { alphanumericFormatter } from "@/ui/input-formatters";

export type UpsertUserFormProps = {
    staffDetails: StaffDetails | null;
    store: StaffUpsertStore;
}

export function StaffUpsertForm(props: UpsertUserFormProps) {
    return (
        <StaffUpsertContext.Provider value={props.store}>
            <FormContent />
        </StaffUpsertContext.Provider>
    );
}

function FormContent() {
    const store = useStaffUpsertStore();
    const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);

    const blocker = useBlocker(({ currentLocation, nextLocation }) =>
        store.hasUnsavedChanges && currentLocation.pathname !== nextLocation.pathname
    );

    useEffect(() => {
        if (blocker.state === "blocked") {
            setShowUnsavedChangesDialog(true);
        }
    }, [blocker.state]);

    const handleDiscardChanges = () => {
        setShowUnsavedChangesDialog(false);
        blocker.proceed?.();
    };

    const handleStayOnPage = () => {
        setShowUnsavedChangesDialog(false);
        blocker.reset?.();
    };

    return (
        <form autoComplete="off">
            <div className={cn("grid grid-cols-12 gap-4 p-4")}>
                <div className="col-span-12 md:col-span-3">
                    <ProfilePictureView />
                </div>
                <div className="col-span-12 md:col-span-9 space-y-6">
                    <BasicInformationView />
                    <ProfessionalInformationView />
                </div>
            </div>
            <ConfirmationDialog
                open={showUnsavedChangesDialog}
                onOpenChange={setShowUnsavedChangesDialog}
                title="Unsaved Changes"
                description="You have unsaved changes. Are you sure you want to leave this page? Your changes will be lost."
                confirmLabel="Discard Changes"
                cancelLabel="Stay on Page"
                onConfirm={handleDiscardChanges}
                onCancel={handleStayOnPage}
                variant="destructive"
            />
        </form>
    );
}

function BasicInformationView() {
    const store = useStaffUpsertStore();
    return (<DetailPanelCard>
        <DetailPanelHeader>
            <DetailPanelTitle>Basic Information</DetailPanelTitle>
        </DetailPanelHeader>
        <DetailPanelContent className="p-4">
            <div className="grid grid-cols-12 gap-6">
                <TextField
                    id="input-first-name"
                    placeholder="Enter first name"
                    className="col-span-4"
                    required
                    label="First name"
                    field={store.formState.firstName}
                    inputFormatters={[
                        personNameFormatter()
                    ]}
                />
                <TextField
                    id="input-last-name"
                    placeholder="Enter last name"
                    className="col-span-4"
                    label="Last name"
                    field={store.formState.lastName}
                    inputFormatters={[
                        personNameFormatter()
                    ]}
                />
                <TextField
                    id="input-username"
                    placeholder="Enter username"
                    className="col-span-4"
                    required
                    label="Username"
                    readOnly
                    onFocus={(e) => e.currentTarget.removeAttribute('readonly')}
                    field={store.formState.username}
                    inputFormatters={[
                        usernameFormatter(),
                    ]}
                />
                <SelectField
                    id="input-gender"
                    label="Gender"
                    required
                    className="col-span-4"
                    field={store.formState.gender}
                    placeholder="Select gender"
                    options={Gender.values}
                    valueGetter={(v: Gender | null) => v?.value || ""}
                    valueSetter={(value: string) => value === "" ? null : Gender.fromValue(value)}
                    optionValueGetter={(g: Gender) => g.value}
                    optionLabelGetter={(g: Gender) => g.label}
                    clearable={true}
                />
                <TextField
                    id="input-email"
                    placeholder="Enter email address"
                    className="col-span-4"
                    required={true}
                    label="Email"
                    field={store.formState.email}
                    type="text"
                    autoComplete="new-email"
                    inputFormatters={[
                        emailFormatter(),
                    ]}
                />
                <PhoneField
                    id="input-phone"
                    placeholder="Enter mobile number"
                    className="col-span-4"
                    required={true}
                    label="Phone"
                    field={store.formState.phone}
                />
                <SelectField
                    disabled={store.isEdit}
                    id="input-role"
                    label="Role"
                    required
                    className="col-span-4"
                    field={store.formState.role}
                    placeholder="Select role"
                    options={store.roles}
                    valueGetter={(r: StaffRoleBase | null) => r?.id ?? ""}
                    valueSetter={(value: number) => {
                        const role = store.roles.find(r => r.id === Number(value));
                        return role || null;
                    }}
                    optionValueGetter={(r: StaffRoleBase) => r.id}
                    optionLabelGetter={(r: StaffRoleBase) => r.name}
                    clearable={true}
                />
                {!store.isEdit && (
                    <TextField
                        id="input-password"
                        placeholder="Create password"
                        className="col-span-4"
                        required={true}
                        label="Password"
                        autoComplete="new-password"
                        field={store.formState.password}
                        type="password"
                    />
                )}
            </div>
        </DetailPanelContent>
    </DetailPanelCard>);
}

function ProfilePictureView() {
    const store = useStaffUpsertStore();
    return (
        <>
            <DetailPanelCard>
                <DetailPanelHeader>
                    <DetailPanelTitle>Profile Picture</DetailPanelTitle>
                </DetailPanelHeader>
                <DetailPanelContent className="flex flex-col gap-4 justify-center items-center p-4">
                    <ImageContainerView>
                        <Observer>
                            {() => {
                                const src = store.currentProfilePictureUrl;
                                if (src) {
                                    return <PictureView src={src} />;
                                } else {
                                    return <NoPictureView />
                                }
                            }}
                        </Observer>
                    </ImageContainerView>
                </DetailPanelContent>
            </DetailPanelCard>
            <Observer>
                {() => {
                    return (
                        <ImageCropperDialog
                            open={store.isEditPictureModelOpen}
                            onOpenChange={(isOpen) => {
                                store.setIsEditPictureModelOpen(isOpen);
                            }}
                            image={store.selectedPictureFile!}
                            onCropComplete={(blob) => store.handleEditImageCompleted(blob)}
                        />
                    );
                }}
            </Observer>
        </>
    );
}

function ProfessionalInformationView() {
    const store = useStaffUpsertStore();
    return (<Observer>
        {() => {
            if (!store.formState.isDoctorRoleSelected) {
                return null;
            }
            return (
                <DetailPanelCard>
                    <DetailPanelHeader>
                        <DetailPanelTitle>Professional Information</DetailPanelTitle>
                    </DetailPanelHeader>
                    <DetailPanelContent className="px-6 py-6">
                        <div className="grid grid-cols-12 gap-6">
                            <TextField
                                id="input-qualification"
                                placeholder="Enter qualification"
                                className="col-span-4"
                                label="Qualification"
                                field={store.formState.doctorQualification}
                                inputFormatters={[
                                    alphanumericFormatter(),
                                ]}
                            />
                            <TextField
                                id="input-speciality"
                                placeholder="Enter speciality"
                                className="col-span-4"
                                label="Speciality"
                                field={store.formState.doctorSpeciality}
                                inputFormatters={[
                                    alphanumericFormatter(),
                                ]}
                            />
                            <TextField
                                id="input-registration-number"
                                placeholder="Enter registration number"
                                className="col-span-4"
                                label="Registration Number"
                                field={store.formState.doctorRegNo}
                                inputFormatters={[
                                    alphanumericFormatter(),
                                ]}
                            />
                            <DateField
                                id="input-career-start-date"
                                placeholder="Select career start date"
                                className="col-span-4"
                                label="Career Start Date"
                                field={store.formState.doctorCareerStartDate}
                            />
                            <TextField
                                id="input-experience"
                                placeholder="Experience"
                                className="col-span-4"
                                label="Experience"
                                field={store.formState.doctorExperience}
                                disabled={true}
                            />
                            <DateField
                                id="input-join-date"
                                placeholder="Select Join Date"
                                className="col-span-4"
                                label="Join Date"
                                field={store.formState.doctorJoinDate}
                            />
                        </div>
                    </DetailPanelContent>
                </DetailPanelCard>
            );
        }}
    </Observer>);
}

function ImageContainerView({ children }: { children: ReactNode }) {
    const store = useStaffUpsertStore();

    const onFileDrop = (acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (!file) return;
        store.handleFileSelect(file);
    };

    const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
        onDrop: onFileDrop,
        maxFiles: 1,
        multiple: false,
    });

    return (
        <>
            <div className="w-full h-64 flex flex-col" {...getRootProps()}>
                <input {...getInputProps()} />
                {children}
            </div>
            <div className="flex flex-row gap-2 w-full">
                <Observer>
                    {() => {
                        const hasPicture = store.currentProfilePictureUrl !== null;
                        return (
                            <>
                                <Button variant="outline" onClick={open} className="flex-1">
                                    {hasPicture ? "Change Picture" : "Choose Picture"}
                                </Button>
                                {hasPicture && (
                                    <Button className="flex-1" variant="destructive" onClick={() => store.handleRemovePicture()}>Remove Picture</Button>
                                )}
                            </>
                        );
                    }}
                </Observer>
            </div>
        </>
    );
}

function PictureView({ src }: { src: string | File | null }) {
    const [imageSrc, setImageSrc] = useState<string | null>(null);

    useEffect(() => {
        if (src instanceof File) {
            const url = URL.createObjectURL(src);
            setImageSrc(url);
            return () => URL.revokeObjectURL(url);
        } else {
            setImageSrc(src);
        }
    }, [src]);

    if (!imageSrc) return null;

    return (
        <img src={imageSrc} alt="Profile Picture" className="size-full object-cover rounded-lg" />
    );
}

function NoPictureView() {
    return (
        <div className="cursor-pointer size-full flex flex-col gap-4 items-center justify-center border-2 border-dashed border-default rounded-lg text-center p-6">
            <UserCircle className="text-tertiary size-14" />
            <div className="text-sm font-medium text-secondary">Click here to upload or drag and drop an image here</div>
        </div>
    );
}