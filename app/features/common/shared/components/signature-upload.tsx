import { formatFileSize } from "@/core/utils/file-size-fmt";
import { useDisplayUrl } from "@/features/common/shared/hooks/use-display-url";
import { ImagePickerWithCropper, useImagePickerWithCropper } from "@/features/common/shared/components/image-picker-with-cropper";
import { TooltipView } from "@/ui/components/tooltip";
import { DeleteConfirmationTrigger } from "@/ui/components/alert-dialog/delete-confirmation-dialog";
import { cn } from "@/ui/utils/cn";
import { serverFileUrl } from "@/infra/api/server-file";
import { ExternalLink, FileSignature, Pencil, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { Trans, useTranslation } from "react-i18next";

//#region Types
export type SignatureUploadTranslations = {
    readonly placeholder: string;
    readonly supportedFormats: string;
    readonly maxSize: string;
    readonly change: string;
    readonly remove: string;
    readonly view?: string;
    readonly ns: string;
};

export type SignatureUploadProps = {
    readonly image: File | string | null;
    readonly onImageSelected: (file: File) => void;
    readonly onImageRemoved: () => void;

    readonly maxFileSizeInBytes: number;
    readonly extensions: string[];

    readonly translations: SignatureUploadTranslations;
    readonly confirmRemove?: boolean;
    readonly confirmRemoveTitle?: string;
    readonly confirmRemoveDescription?: string | ReactNode;
    readonly className?: string;
    readonly sizeClassName?: string;
    readonly aspectRatio?: number;
};
//#endregion


//#region SignatureUpload
export function SignatureUpload(props: SignatureUploadProps) {
    const {
        onImageSelected,
        maxFileSizeInBytes,
        extensions,
        aspectRatio = 4 / 1
    } = props;

    return (
        <ImagePickerWithCropper
            onImageSelected={onImageSelected}
            extensions={extensions}
            maxFileSizeInBytes={maxFileSizeInBytes}
            aspectRatio={aspectRatio}
        >
            <SignatureUploadContent {...props} />
        </ImagePickerWithCropper>
    );
}
//#endregion

//#region SignatureUploadContent
function SignatureUploadContent(props: SignatureUploadProps) {
    const {
        image,
        onImageRemoved,
        confirmRemove,
        confirmRemoveTitle,
        confirmRemoveDescription,
        translations,
        className,
        sizeClassName = "w-full max-w-sm h-32"
    } = props;

    const { open: openFileDialog, getInputProps, getRootProps, isDragActive } = useImagePickerWithCropper();
    const { t } = useTranslation(translations.ns);

    const displayUrl = useDisplayUrl(image);
    // Full URL for view/download — when image is a string URL, resolve server prefix
    const viewUrl = typeof image === "string" ? serverFileUrl(image) : displayUrl;

    return (
        <div className={cn("flex flex-col", className)}>
            <input {...getInputProps()} />

            <div className={cn("shrink-0", sizeClassName)}>
                {displayUrl ? (
                    <div className="size-full relative group rounded-lg overflow-hidden shadow-sm border border-default bg-gray-50 flex items-center justify-center">
                        <img
                            className="object-contain size-full p-2"
                            src={displayUrl}
                            alt="Signature"
                        />

                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors flex items-end justify-center pb-3">
                            <div className="flex items-center gap-1.5 bg-white/95 backdrop-blur-sm rounded-full px-1.5 py-1 shadow-lg border border-gray-200">
                                {viewUrl && (
                                    <TooltipView
                                        trigger={
                                            <a
                                                href={viewUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center justify-center size-7 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors cursor-pointer"
                                            >
                                                <ExternalLink className="size-3.5" />
                                            </a>
                                        }
                                        content={translations.view ? t(translations.view) : "View"}
                                    />
                                )}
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
                    <SignaturePlaceholder
                        openFileDialog={openFileDialog}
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

//#region SignaturePlaceholder
function SignaturePlaceholder({
    openFileDialog,
    getRootProps,
    isDragActive,
    props
}: {
    openFileDialog: () => void;
    getRootProps: () => any;
    isDragActive: boolean;
    props: SignatureUploadProps;
}) {
    const { maxFileSizeInBytes, extensions, translations } = props;
    const { t } = useTranslation(translations.ns);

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
            <FileSignature className="size-10 text-tertiary mb-3" />
            <div className="text-tertiary text-xs">
                {t(translations.supportedFormats, { extensions: formattedExtensions })}
            </div>
            <div className="text-tertiary text-xs">
                {t(translations.maxSize, { size: maxSize })}
            </div>
            <div className="text-tertiary text-sm font-semibold mt-2">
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
        </div>
    );
}
//#endregion
