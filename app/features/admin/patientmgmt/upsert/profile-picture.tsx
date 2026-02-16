import { formatFileSize } from "@/core/utils/file-size-fmt";
import { ImagePickerWithCropper, useImagePickerWithCropper } from "@/features/common/shared/components/image-picker-with-cropper";
import { ImageUploadPreview } from "@/features/common/shared/components/picture-upload-preview";
import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog/delete-confirmation-dialog";
import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { UserCircle } from "lucide-react";
import { Observer } from "mobx-react-lite";
import React, { useState } from "react";
import { usePatientUpsertStore } from "./store";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { patientManagementNamespace } from '@/i18n/namespaces';

export function ProfilePictureUpload() {
    const store = usePatientUpsertStore();
    const handleFileSelect = async (file: File) => {
        store.handleFileSelect(file);
    };
    return (
        <ImagePickerWithCropper
            onImageSelected={handleFileSelect}
            extensions={store.profilePictureAllowedExtensions}
            maxFileSizeInBytes={store.maxProfilePictureSize}
        >
            <ProfilePictureContent />
        </ImagePickerWithCropper>
    );
}

function ProfilePictureContent() {
    const store = usePatientUpsertStore();
    const t = store.t;
    const { open, getInputProps, getRootProps, isDragActive } = useImagePickerWithCropper();
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

    const handleClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        open();
    };

    const handleRemove = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsDeleteDialogOpen(true);
    };

    const handleConfirmRemove = async () => {
        await store.updateProfilePicture(null);
        setIsDeleteDialogOpen(false);
    };

    return (
        <>
            <input {...getInputProps()} />
            <div {...getRootProps()}>
                <Observer>
                    {() => {
                        if (store.patientDetails?.profilePictureUrl || store.profilePictureFile) {
                            return (
                                <div className="flex flex-col items-start gap-3">
                                    <ImageUploadPreview
                                        //src={serverFileUrlSafe(store.patientDetails.profilePictureUrl)}
                                        src={store.profilePictureFile || serverFileUrlSafe(store.patientDetails?.profilePictureUrl!)}
                                        alt={t('field_profile_picture_alt', { ns: patientManagementNamespace })}
                                        className="h-48 w-48 rounded-lg border-2 border-default object-cover"
                                        onClick={(e) => e.stopPropagation()}
                                    />
                                    <div className="flex gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="flex-1"
                                            onClick={handleClick}
                                        >
                                            {t('field_profile_picture_choose_file', { ns: patientManagementNamespace })}
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="destructive-outline"
                                            size="sm"
                                            className="flex-1"
                                            onClick={handleRemove}
                                        >
                                            {t('field_profile_picture_remove', { ns: patientManagementNamespace })}
                                        </Button>
                                    </div>
                                </div>
                            );
                        } else {
                            return <NoPictureView isDragActive={isDragActive} />;
                        }
                    }}
                </Observer>
            </div>
            <DeleteConfirmationDialog
                open={isDeleteDialogOpen}
                onOpenChange={setIsDeleteDialogOpen}
                itemName={t('field_profile_picture_alt', { ns: patientManagementNamespace })}
                onConfirm={handleConfirmRemove}
            />
        </>
    );
}

function NoPictureView({ isDragActive }: { isDragActive: boolean }) {
    const store = usePatientUpsertStore();
    const t = store.t;
    return (
        <div
            className={cn(
                "flex h-48 w-48 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-default p-5 text-center transition-colors",
                isDragActive && "border-primary bg-primary/5"
            )}
        >
            <UserCircle className="mb-1 size-12 text-tertiary" />
            <div className="mb-0.5 text-sm font-semibold text-secondary">
                {t('field_profile_picture_upload_title', { ns: patientManagementNamespace })}
            </div>
            <div className="mb-0.5 text-xs text-tertiary">
                {t('field_profile_picture_upload_placeholder', { ns: patientManagementNamespace })}
            </div>
            <div className="text-xs uppercase text-tertiary">
                {store.profilePictureAllowedExtensions.join(", ")} • Max{" "}
                {formatFileSize(store.maxProfilePictureSize)}
            </div>
        </div>
    );
}