import { formatFileSize } from "@/core/utils/file-size-fmt";
import { useDisplayUrlWithPending } from "@/features/common/shared/hooks/use-display-url";
import { ImagePickerWithCropper, useImagePickerWithCropper } from "@/features/common/shared/components/image-picker-with-cropper";
import { TooltipView } from "@/ui/components/tooltip";
import { DeleteConfirmationTrigger } from "@/ui/components/alert-dialog/delete-confirmation-dialog";
import { cn } from "@/ui/utils/cn";
import { Pencil, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { Trans, useTranslation } from "react-i18next";

//#region Types
export type LogoUploadTranslations = {
    readonly placeholder: string;
    readonly supportedFormats: string;
    readonly maxSize: string;
    readonly change: string;
    readonly remove: string;
    readonly pending: string;
    readonly ns: string;
};

export type LogoUploadProps = {
    readonly image: File | string | null;
    readonly isPending: boolean;
    readonly onImageSelected: (file: File) => void;
    readonly onImageRemoved: () => void;
    readonly confirmRemove?: boolean;
    readonly confirmRemoveTitle?: string;
    readonly confirmRemoveDescription?: string | ReactNode;

    readonly maxFileSizeInBytes: number;
    readonly extensions: string[];
    readonly aspectRatio: string | null;

    readonly translations: LogoUploadTranslations;
    readonly icon: ReactNode;
    readonly className?: string;
};
//#endregion

//#region Helper Functions
function parseAspectRatio(ratio: string | null | undefined): number | undefined {
    if (!ratio) return undefined;

    const parts = ratio.split(':');
    if (parts.length === 2) {
        const w = parseFloat(parts[0]);
        const h = parseFloat(parts[1]);
        if (!isNaN(w) && !isNaN(h) && h !== 0) return w / h;
    }

    const num = parseFloat(ratio);
    return isNaN(num) ? undefined : num;
}
//#endregion

//#region LogoUpload
export function LogoUpload(props: LogoUploadProps) {
    const {
        onImageSelected,
        onImageRemoved,
        maxFileSizeInBytes,
        extensions,
        aspectRatio,
        confirmRemove,
        confirmRemoveTitle,
        confirmRemoveDescription
    } = props;

    const numericAspectRatio = parseAspectRatio(aspectRatio);

    return (
        <ImagePickerWithCropper
            onImageSelected={(file) => file ? onImageSelected(file) : onImageRemoved()}
            extensions={extensions}
            maxFileSizeInBytes={maxFileSizeInBytes}
            aspectRatio={numericAspectRatio}
        >
            <LogoUploadContent {...props} />
        </ImagePickerWithCropper>
    );
}
//#endregion

//#region LogoUploadContent
function LogoUploadContent(props: LogoUploadProps) {
    const {
        image,
        isPending,
        onImageRemoved,
        confirmRemove,
        confirmRemoveTitle,
        confirmRemoveDescription,
        translations,
        className
    } = props;

    const { open: openFileDialog, getInputProps, getRootProps, isDragActive } = useImagePickerWithCropper();
    const { t } = useTranslation(translations.ns);

    const { displayUrl, isPending: isPendingDisplay } = useDisplayUrlWithPending(image, isPending);

    return (
        <div className={cn("flex flex-col", className)}>
            <input {...getInputProps()} />

            <div className="w-64 h-40 shrink-0">
                {displayUrl ? (
                    <div className="size-full relative group rounded bg-white border border-default shadow-sm overflow-hidden">
                        <img
                            className="object-contain rounded size-full"
                            src={displayUrl}
                            alt="Logo"
                        />

                        {isPendingDisplay && translations.pending && (
                            <div className="absolute top-0 left-0 right-0 bg-primary/80 text-white text-xs text-center py-1 z-10 shadow-sm">
                                {t(translations.pending)}
                            </div>
                        )}

                        <div className="absolute bottom-2 right-2 flex items-center gap-1.5 bg-white/90 backdrop-blur-sm rounded-full px-1.5 py-1 shadow-md border border-gray-200">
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
                ) : (
                    <LogoPlaceholder
                        {...props}
                        openFileDialog={openFileDialog}
                        getRootProps={getRootProps}
                        isDragActive={isDragActive}
                    />
                )}
            </div>
        </div>
    );
}
//#endregion

//#region LogoPlaceholder
function LogoPlaceholder(props: LogoUploadProps & {
    openFileDialog: () => void;
    getRootProps: () => any;
    isDragActive: boolean;
}) {
    const {
        openFileDialog,
        getRootProps,
        isDragActive,
        maxFileSizeInBytes,
        extensions,
        translations,
        icon
    } = props;

    const { t } = useTranslation(translations.ns);

    const formattedExtensions = extensions.map(ext => ext.toUpperCase().replace('.', '')).join(", ");
    const maxSize = formatFileSize(maxFileSizeInBytes);

    return (
        <div
            {...getRootProps()}
            className={cn(
                "size-full border-2 border-dashed border-default rounded flex flex-col items-center justify-center p-5 text-center cursor-pointer shadow-sm",
                isDragActive && "border-primary bg-primary-50"
            )}
            onClick={openFileDialog}
            tabIndex={0}
        >
            {icon}

            <div className="text-tertiary text-sm">
                {t(translations.supportedFormats, { extensions: formattedExtensions })}
            </div>
            <div className="text-tertiary text-sm">
                {t(translations.maxSize, { size: maxSize })}
            </div>
            <div className="text-tertiary text-sm font-semibold mt-3">
                <Trans
                    i18nKey={translations.placeholder}
                    ns={translations.ns}
                    components={{
                        1: (
                            <button
                                type="button"
                                className="underline text-primary cursor-pointer hover:text-primary/80"
                                tabIndex={-1}
                                onClick={(e) => {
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
