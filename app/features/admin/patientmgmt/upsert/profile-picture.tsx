import { formatFileSize } from "@/core/utils/file-size-fmt";
import { ImagePickerWithCropper, useImagePickerWithCropper } from "@/features/shared/components/picture-upload";
import { ImageUploadPreview } from "@/features/shared/components/picture-upload/picture-upload-preview";
import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog/delete-confirmation-dialog";
import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { UserCircle } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useState } from "react";
import { usePatientUpsertStore } from "./store";
import { serverFileUrl, serverFileUrlSafe } from "@/infra/api/server-file";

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
    const { open, getInputProps, getRootProps, isDragActive } = useImagePickerWithCropper();
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

    const handleClick = () => {
        open();
    };

    const handleRemove = () => {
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
                        if (store.patientDetails?.profilePictureUrl) {
                            return (
                                <div className="flex flex-col gap-4 items-center">
                                    <ImageUploadPreview
                                        src={serverFileUrlSafe(store.patientDetails.profilePictureUrl)}
                                        alt="Profile Picture"
                                        className="h-48 w-48 object-cover rounded-lg cursor-pointer border-2 border-default"
                                        onClick={handleClick}
                                    />
                                    <div className="flex flex-col gap-2 items-center">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={handleClick}
                                            className="w-full max-w-32"
                                        >
                                            Choose File
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="destructive-outline"
                                            size="sm"
                                            onClick={handleRemove}
                                            className="w-full max-w-32"
                                        >
                                            Remove Picture
                                        </Button>
                                    </div>
                                </div>
                            );
                        } else {
                            return <NoPictureView onClick={handleClick} isDragActive={isDragActive} />;
                        }
                    }}
                </Observer>
            </div>
            <DeleteConfirmationDialog
                open={isDeleteDialogOpen}
                onOpenChange={setIsDeleteDialogOpen}
                itemName="profile picture"
                onConfirm={handleConfirmRemove}
            />
        </>
    );
}

function NoPictureView({ onClick, isDragActive }: { onClick: () => void; isDragActive: boolean }) {
    const store = usePatientUpsertStore();
    return (
        <div
            className={cn(
                "cursor-pointer flex flex-col gap-2 items-center justify-center border-2 border-dashed border-default rounded-lg text-center p-5 transition-colors h-48 w-48",
                isDragActive && "border-primary bg-primary/5"
            )}
            onClick={onClick}
        >
            <UserCircle className="text-tertiary size-12 mb-1" />
            <div className="text-sm font-semibold text-secondary mb-0.5">
                Upload profile picture
            </div>
            <div className="text-xs text-tertiary mb-0.5">
                Drag and drop or click to browse
            </div>
            <div className="text-xs text-tertiary uppercase">
                {store.profilePictureAllowedExtensions.join(", ")} • Max{" "}
                {formatFileSize(store.maxProfilePictureSize)}
            </div>
        </div>
    );
}