import { formatFileSize } from "@/core/utils/file-size-fmt";
import { useDisplayUrl } from "@/features/common/shared/hooks/use-display-url";
import { ImagePickerWithCropper, useImagePickerWithCropper } from "@/features/common/shared/components/image-picker-with-cropper";
import { TooltipView } from "@/ui/components/tooltip";
import { DeleteConfirmationTrigger } from "@/ui/components/alert-dialog/delete-confirmation-dialog";
import { cn } from "@/ui/utils/cn";
import { CircleUserRound, Camera, Pencil, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { Trans, useTranslation } from "react-i18next";

//#region Types
export type ProfilePictureUploadTranslations = {
    readonly placeholder: string;
    readonly supportedFormats: string;
    readonly maxSize: string;
    readonly change: string;
    readonly remove: string;
    readonly ns: string;
};

export type ProfilePictureUploadProps = {
    readonly image: File | string | null;
    readonly onImageSelected: (file: File) => void;
    readonly onImageRemoved: () => void;

    readonly maxFileSizeInBytes: number;
    readonly extensions: string[];

    readonly translations: ProfilePictureUploadTranslations;
    readonly confirmRemove?: boolean;
    readonly confirmRemoveTitle?: string;
    readonly confirmRemoveDescription?: string | ReactNode;
    readonly className?: string;
    readonly sizeClassName?: string;
};
//#endregion


//#region ProfilePictureUpload
export function ProfilePictureUpload(props: ProfilePictureUploadProps) {
    const {
        onImageSelected,
        maxFileSizeInBytes,
        extensions,
    } = props;

    return (
        <ImagePickerWithCropper
            onImageSelected={onImageSelected}
            extensions={extensions}
            maxFileSizeInBytes={maxFileSizeInBytes}
        >
            <ProfilePictureUploadContent {...props} />
        </ImagePickerWithCropper>
    );
}
//#endregion

//#region ProfilePictureUploadContent
function ProfilePictureUploadContent(props: ProfilePictureUploadProps) {
    const {
        image,
        onImageRemoved,
        confirmRemove,
        confirmRemoveTitle,
        confirmRemoveDescription,
        translations,
        className,
        sizeClassName = "size-48 lg:size-56"
    } = props;

    const { open: openFileDialog, openCamera, getInputProps, getRootProps, isDragActive } = useImagePickerWithCropper();
    const { t } = useTranslation(translations.ns);
    const { t: tCommon } = useTranslation("common");

    const displayUrl = useDisplayUrl(image);

    return (
        <div className={cn("flex flex-col", className)}>
            <input {...getInputProps()} />

            <div className={cn("shrink-0", sizeClassName)}>
                {displayUrl ? (
                    <div className="size-full relative group rounded-lg overflow-hidden shadow-sm border border-default">
                        <img
                            className="object-cover size-full"
                            src={displayUrl}
                            alt="Profile"
                        />

                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-end justify-center pb-3">
                            <div className="flex items-center gap-1.5 bg-white/95 backdrop-blur-sm rounded-full px-1.5 py-1 shadow-lg border border-gray-200">
                                <TooltipView
                                    trigger={
                                        <button
                                            type="button"
                                            className="size-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors cursor-pointer"
                                            onClick={openCamera}
                                        >
                                            <Camera className="size-3.5 text-gray-600" />
                                        </button>
                                    }
                                    content={tCommon("camera.takePhoto")}
                                />
                                <TooltipView
                                    trigger={
                                        <button
                                            type="button"
                                            className="size-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors cursor-pointer"
                                            onClick={openFileDialog}
                                        >
                                            <Pencil className="size-3.5 text-gray-600" />
                                        </button>
                                    }
                                    content={t(translations.change)}
                                />
                                {confirmRemove ? (
                                    <DeleteConfirmationTrigger
                                        trigger={
                                            <button
                                                type="button"
                                                className="size-7 rounded-full bg-red-100 hover:bg-red-200 flex items-center justify-center transition-colors cursor-pointer"
                                            >
                                                <Trash2 className="size-3.5 text-red-600" />
                                            </button>
                                        }
                                        title={confirmRemoveTitle}
                                        description={confirmRemoveDescription}
                                        onConfirm={onImageRemoved}
                                    />
                                ) : (
                                    <TooltipView
                                        trigger={
                                            <button
                                                type="button"
                                                className="size-7 rounded-full bg-red-100 hover:bg-red-200 flex items-center justify-center transition-colors cursor-pointer"
                                                onClick={onImageRemoved}
                                            >
                                                <Trash2 className="size-3.5 text-red-600" />
                                            </button>
                                        }
                                        content={t(translations.remove)}
                                    />
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <ProfilePicturePlaceholder
                        openFileDialog={openFileDialog}
                        openCamera={openCamera}
                        getRootProps={getRootProps}
                        isDragActive={isDragActive}
                        props={props}
                    />
                )}
            </div>
        </div>
    );
}
//#endregion

//#region ProfilePicturePlaceholder
function ProfilePicturePlaceholder({
    openFileDialog,
    openCamera,
    getRootProps,
    isDragActive,
    props
}: {
    openFileDialog: () => void;
    openCamera: () => void;
    getRootProps: () => any;
    isDragActive: boolean;
    props: ProfilePictureUploadProps;
}) {
    const { maxFileSizeInBytes, extensions, translations } = props;
    const { t } = useTranslation(translations.ns);
    const { t: tCommon } = useTranslation("common");

    const formattedExtensions = extensions.map(ext => ext.toUpperCase().replace('.', '')).join(", ");
    const maxSize = formatFileSize(maxFileSizeInBytes);

    return (
        <div
            {...getRootProps()}
            className={cn(
                "size-full border-2 border-dashed border-default rounded-lg flex flex-col items-center justify-center p-5 text-center transition-colors cursor-pointer",
                isDragActive ? "border-primary bg-primary-50" : ""
            )}
            onClick={openFileDialog}
            tabIndex={0}
        >
            <CircleUserRound className="size-18 text-tertiary mb-4" />
            <div className="text-tertiary text-sm">
                {t(translations.supportedFormats, { extensions: formattedExtensions })}
            </div>
            <div className="text-tertiary text-sm">
                {t(translations.maxSize, { size: maxSize })}
            </div>
            <div className="text-tertiary text-sm font-semibold mt-4">
                <Trans
                    i18nKey={translations.placeholder}
                    ns={translations.ns}
                    components={{
                        1: (
                            <button
                                type="button"
                                className="underline text-primary cursor-pointer"
                                tabIndex={-1}
                                onClick={e => {
                                    e.stopPropagation();
                                    openFileDialog();
                                }}
                            />
                        )
                    }}
                />
            </div>
            <button
                type="button"
                className="flex items-center justify-center gap-1.5 mt-3 text-sm font-semibold text-primary cursor-pointer hover:underline"
                onClick={e => {
                    e.stopPropagation();
                    openCamera();
                }}
            >
                <Camera className="size-3.5" />
                {tCommon("camera.takePhoto")}
            </button>
        </div>
    );
}
//#endregion
