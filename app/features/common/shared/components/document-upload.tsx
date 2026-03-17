import { formatFileSize } from "@/core/utils/file-size-fmt";
import { buildAcceptFromExtensions, getFileTypeFromUrl } from "@/core/utils/file-utils";
import { ImageUploadContainer } from "@/features/common/shared/components/picture-upload-preview";
import { serverFileUrl } from "@/infra/api/server-file";
import { FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field";
import { TooltipView } from "@/ui/components/tooltip";
import { DeleteConfirmationTrigger } from "@/ui/components/alert-dialog/delete-confirmation-dialog";
import { cn } from "@/ui/utils/cn";
import { Edit, ExternalLink, FileText, Trash2, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

//#region Types
export type DocumentUploadProps = {
    label?: string;
    tooltip?: string;
    fileUrl: string | null | undefined;
    onFileSelected: (file: File) => void;
    onDelete: () => void;

    changeLabel: string;
    deleteTooltip: string;
    viewLabel?: string;

    allowedFileTypes: string[];
    maxSize: number;

    icon?: LucideIcon;

    isLoading?: boolean;
    loadingText?: string;
    errorMessage?: string;
    required?: boolean;

    formattedSupportText?: string;
    dragOrClickText?: string;
    readonly confirmDelete?: boolean;
    readonly confirmDeleteTitle?: string;
    readonly confirmDeleteDescription?: string | ReactNode;
};
//#endregion

//#region DocumentUpload
export function DocumentUpload(props: DocumentUploadProps) {
    const { onFileSelected, allowedFileTypes, maxSize } = props;

    return (
        <ImageUploadContainer
            onFileSelected={onFileSelected}
            accept={buildAcceptFromExtensions(allowedFileTypes)}
            maxSize={maxSize}
            render={({ open, getInputProps, getRootProps, isDragActive }) => (
                <DocumentUploadUI
                    {...props}
                    isDragActive={isDragActive}
                    getInputProps={getInputProps}
                    getRootProps={getRootProps}
                    onChangeClick={open}
                />
            )}
        />
    );
}
//#endregion

//#region DocumentUploadUI
export type DocumentUploadUIProps = DocumentUploadProps & {
    getInputProps: () => any;
    getRootProps?: () => any;
    isDragActive?: boolean;
    onChangeClick: () => void;
};

export function DocumentUploadUI({
    label,
    tooltip,
    fileUrl,
    onDelete,
    onChangeClick,
    changeLabel,
    deleteTooltip,
    confirmDelete,
    confirmDeleteTitle,
    confirmDeleteDescription,
    viewLabel,
    allowedFileTypes,
    maxSize,
    icon = FileText,
    getInputProps,
    getRootProps,
    isDragActive = false,
    isLoading = false,
    loadingText = "Uploading...",
    errorMessage,
    required = false,
    formattedSupportText,
    dragOrClickText
}: DocumentUploadUIProps) {

    const defaultFormattedSupportText = formattedSupportText ??
        `Supports ${allowedFileTypes.map(ext => ext.toUpperCase()).join(', ')} up to ${formatFileSize(maxSize)}`;

    return (
        <div className="flex flex-col gap-2 h-full">
            {label && <FieldLabel tooltip={tooltip}>{label}{required && <FieldReqMark />}</FieldLabel>}

            <input {...getInputProps()} />

            <div className="flex-1">
                {isLoading ? (
                    <UploadLoadingState loadingText={loadingText} />
                ) : fileUrl ? (
                    <UploadPreviewWithActions
                        fileUrl={fileUrl}
                        label={label}
                        viewLabel={viewLabel}
                        onDelete={onDelete}
                        onChangeClick={onChangeClick}
                        changeLabel={changeLabel}
                        deleteTooltip={deleteTooltip}
                        confirmDelete={confirmDelete}
                        confirmDeleteTitle={confirmDeleteTitle}
                        confirmDeleteDescription={confirmDeleteDescription}
                    />
                ) : (
                    <UploadEmptyState
                        icon={icon}
                        formattedSupportText={defaultFormattedSupportText}
                        dragOrClickText={dragOrClickText}
                        getRootProps={getRootProps}
                        isDragActive={isDragActive}
                    />
                )}
            </div>

            {errorMessage && <FieldError errors={[{ message: errorMessage }]} />}
        </div>
    );
}
//#endregion

//#region UploadLoadingState
function UploadLoadingState({ loadingText }: { loadingText: string }) {
    return (
        <div className="border-2 border-dashed border-primary rounded p-4 h-full min-h-[9rem] flex flex-col items-center justify-center text-center bg-primary/5">
            <div className="size-6 border-2 border-primary border-t-transparent rounded-full animate-spin mb-2" />
            <div className="text-primary text-sm font-medium">{loadingText}</div>
        </div>
    );
}
//#endregion

//#region UploadEmptyState
function UploadEmptyState({
    icon: Icon,
    formattedSupportText,
    dragOrClickText,
    getRootProps,
    isDragActive
}: {
    icon: LucideIcon;
    formattedSupportText?: string;
    dragOrClickText?: string;
    getRootProps?: () => any;
    isDragActive: boolean;
}) {
    return (
        <div
            {...(getRootProps?.() ?? {})}
            className={cn(
                "border-2 border-dashed border-default rounded p-4 h-full min-h-[9rem] flex flex-col items-center justify-center text-center cursor-pointer transition-colors",
                isDragActive ? "border-primary bg-primary-50" : "hover:border-primary"
            )}
        >
            <Icon className="size-8 text-tertiary mb-2" />
            <div className="text-secondary text-sm font-medium">
                {dragOrClickText || "Drag and drop or click here to upload"}
            </div>
            <div className="text-tertiary text-xs">
                {formattedSupportText}
            </div>
        </div>
    );
}
//#endregion

//#region UploadPreviewWithActions
function UploadPreviewWithActions({
    fileUrl,
    label,
    viewLabel,
    onDelete,
    onChangeClick,
    changeLabel,
    deleteTooltip,
    confirmDelete,
    confirmDeleteTitle,
    confirmDeleteDescription,
}: {
    fileUrl: string;
    label?: string;
    viewLabel?: string;
    onDelete: () => void;
    onChangeClick: () => void;
    changeLabel: string;
    deleteTooltip: string;
    confirmDelete?: boolean;
    confirmDeleteTitle?: string;
    confirmDeleteDescription?: string | ReactNode;
}) {
    const fileType = getFileTypeFromUrl(fileUrl);
    const isPdf = fileType === "pdf";
    const fullUrl = serverFileUrl(fileUrl);

    const ActionOverlay = () => (
        <div className="absolute inset-0 flex items-end justify-center pb-3 pointer-events-none">
            <div className="flex items-center gap-1.5 bg-white/95 backdrop-blur-sm rounded-full px-1.5 py-1 shadow-lg border border-gray-200 pointer-events-auto">
                <TooltipView
                    trigger={
                        <a
                            href={fullUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center size-7 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors cursor-pointer"
                        >
                            <ExternalLink className="size-3.5" />
                        </a>
                    }
                    content={viewLabel ?? "View"}
                />
                <TooltipView
                    trigger={
                        <button
                            type="button"
                            onClick={onChangeClick}
                            className="inline-flex items-center justify-center size-7 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors cursor-pointer"
                        >
                            <Edit className="size-3.5" />
                        </button>
                    }
                    content={changeLabel}
                />
                {confirmDelete ? (
                    <DeleteConfirmationTrigger
                        trigger={
                            <button
                                type="button"
                                className="inline-flex items-center justify-center size-7 rounded-full bg-red-100 hover:bg-red-200 text-red-600 transition-colors cursor-pointer"
                            >
                                <Trash2 className="size-3.5" />
                            </button>
                        }
                        title={confirmDeleteTitle}
                        description={confirmDeleteDescription}
                        onConfirm={onDelete}
                    />
                ) : (
                    <TooltipView
                        trigger={
                            <button
                                type="button"
                                onClick={onDelete}
                                className="inline-flex items-center justify-center size-7 rounded-full bg-red-100 hover:bg-red-200 text-red-600 transition-colors cursor-pointer"
                            >
                                <Trash2 className="size-3.5" />
                            </button>
                        }
                        content={deleteTooltip}
                    />
                )}
            </div>
        </div>
    );

    if (isPdf) {
        return (
            <div className="border-2 border-dashed border-default rounded h-full min-h-[9rem] max-h-56 flex items-center justify-center relative overflow-hidden">
                <div className="flex flex-col items-center gap-1 text-center">
                    <FileText className="size-12 text-tertiary" />
                    <span className="text-secondary text-xs">PDF Document</span>
                </div>
                <ActionOverlay />
            </div>
        );
    }

    return (
        <div className="border-2 border-dashed border-default rounded h-full min-h-[9rem] max-h-56 flex items-center justify-center relative overflow-hidden">
            <img
                src={fullUrl}
                className="max-h-full max-w-full object-contain"
                alt={label || "Preview"}
            />
            <ActionOverlay />
        </div>
    );
}
//#endregion
