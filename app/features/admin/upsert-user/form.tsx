import { Gender } from "@/domain/common/models/gender";
import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
import {
    DetailPanelCard,
    DetailPanelContent,
    DetailPanelHeader,
    DetailPanelTitle,
} from "@/features/shared/components/card/detail-panel-card";
import { ImageCropperDialog } from "@/features/shared/components/image-cropper";
import { SelectField } from "@/ui/components/select-field";
import { TextField } from "@/ui/components/text-field";
import { cn } from "@/ui/utils/cn";
import { User, UserCircle } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useCallback, useRef, type ReactNode } from "react";
import { useDropzone } from "react-dropzone";
import { UpsertUserContext, useUpsertUserStore } from "./context";
import type { UpsertFormCallbacks, UpsertFormData } from "./models";
import { UpsertUserStore } from "./store";
import { Button } from "@/ui/components/button";

export type UpsertUserFormProps = {
    data: UpsertFormData;
    callbacks: UpsertFormCallbacks;
    containerClassName?: string;
}

export function UpsertUserForm(props: UpsertUserFormProps) {
    const storeRef = useRef<UpsertUserStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new UpsertUserStore({
            data: props.data,
            callbacks: props.callbacks
        });
    }
    const store = storeRef.current;
    return (
        <UpsertUserContext.Provider value={store}>
            <FormContent containerClassName={props.containerClassName} />
        </UpsertUserContext.Provider>
    );
}

function FormContent({ containerClassName }: { containerClassName?: string }) {
    const store = useUpsertUserStore();
    return (<div className={cn("grid grid-cols-12 gap-4 p-4", containerClassName)}>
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

    return (<>
        <DetailPanelCard>
            <DetailPanelHeader>
                <DetailPanelTitle>Profile Picture</DetailPanelTitle>
            </DetailPanelHeader>
            <DetailPanelContent className="flex flex-col gap-4 justify-center items-center min-h-[200px] p-4">
                <ImageContainerView>
                    <Observer>
                        {() => {
                            let imageSrc: string | null = null;
                            if (store.confirmedPictureFile !== null) {
                                imageSrc = URL.createObjectURL(store.confirmedPictureFile);
                            }
                            else if (store.data.userDetails?.profileUrl) {
                                imageSrc = store.data.userDetails.profileUrl;
                            }
                            if (imageSrc) {
                                return <PictureView src={imageSrc} />;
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
                return (<ImageCropperDialog
                    open={store.isEditPictureModelOpen}
                    onOpenChange={(isOpen) => {
                        store.isEditPictureModelOpen = isOpen;
                    }}
                    image={store.selectedPictureFile!}
                    onCropComplete={(blob) => store.handleEditImageCompleted(blob)}
                />);
            }}
        </Observer>
    </>);
}

function ImageContainerView({ children }: { children: ReactNode }) {
    const store = useUpsertUserStore();

    const onFileDrop = (acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (!file) return;
        store.handleFileSelect(file);
    };

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop: onFileDrop,
        maxFiles: 1,
        multiple: false,
    });

    const inputRef = useRef<HTMLInputElement | null>(null);

    const triggerFileChooser = useCallback(() => () => {
        inputRef.current?.click();
    }, [inputRef]);

    return (<>
        <div className="w-full flex flex-col" {...getRootProps()}>
            <input ref={inputRef} {...getInputProps()} />
            {children}
        </div>
        <div className="flex flex-row gap-2">
            <Observer>
                {() => {
                    return (
                        <>
                            <Button variant="outline" onClick={triggerFileChooser}>Choose Picture</Button>
                            <Button variant="destructive">Remove Picture</Button>
                        </>
                    );
                }}
            </Observer>
        </div>
    </>);
}



function PictureView({ src }: { src: string }) {
    return (<img src={src} alt="Profile Picture" className="size-full object-cover rounded-lg" />);
}

function NoPictureView() {
    return (<div className="cursor-pointer size-full flex flex-col gap-4 items-center justify-center border-2 border-dashed border-default rounded-lg text-center p-6">
        <UserCircle className="text-tertiary size-14" />
        <div className="text-sm font-medium text-secondary">Click here to upload or drag and drop an image here</div>
    </div>);
}


function BasicInformationView() {
    const store = useUpsertUserStore();
    return (<DetailPanelCard>
        <DetailPanelHeader>
            <DetailPanelTitle>Basic Information</DetailPanelTitle>
        </DetailPanelHeader>
        <DetailPanelContent className="px-6 py-6">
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
                {!store.isEdit && (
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
        </DetailPanelContent>
    </DetailPanelCard>);
}

function ProfessionalInformationView() {
    const store = useUpsertUserStore();
    return (<Observer>
        {() => {
            if (!store.isDoctorRoleSelected) {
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
                    </DetailPanelContent>
                </DetailPanelCard>
            );
        }}
    </Observer>);
}