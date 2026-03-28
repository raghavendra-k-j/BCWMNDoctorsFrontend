import { formatFileSize } from "@/core/utils/file-size-fmt";
import { buildAcceptFromExtensions } from "@/core/utils/file-utils";
import { ImagePickerWithCropper } from "@/features/common/shared/components/image-picker-with-cropper";
import { ImageUploadContainer } from "@/features/common/shared/components/picture-upload-preview";
import { baseNamespace, staffManagementNamespace, staffMgmtNamespace } from "@/i18n/namespaces";
import { FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field";
import { TooltipView } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import type { LucideIcon } from "lucide-react";
import { Edit, ExternalLink, FileText, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { Observer } from "mobx-react-lite";
import { useDoctorProfileStore } from "./store";

//#region Preview for selected file with actions
interface FilePreviewProps {
    file: File;
    label: string;
    onDelete: () => void;
    onChangeClick: () => void;
    changeLabel: string;
    deleteTooltip: string;
    t: TFunction;
}

/**
 * Shows a preview of the selected file with action buttons.
 * For PDFs, shows a file icon. For images, creates a preview URL.
 */
function FilePreviewWithActions({
    file,
    label,
    onDelete,
    onChangeClick,
    changeLabel,
    deleteTooltip,
    t,
}: FilePreviewProps) {
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    const previewUrl = isPdf ? null : URL.createObjectURL(file);

    // Action buttons overlay
    const ActionOverlay = () => (
        <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/50 via-black/25 to-transparent">
            <div className="flex items-center justify-center gap-2">
                {/* View (only for images) */}
                {!isPdf && previewUrl && (
                    <TooltipView
                        trigger={
                            <a
                                href={previewUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center justify-center size-8 rounded-full bg-white/90 hover:bg-white text-neutral-700 hover:text-primary-600 transition-colors shadow-sm"
                            >
                                <ExternalLink className="size-4" />
                            </a>
                        }
                        content={t('actions.view', { ns: baseNamespace })}
                    />
                )}
                {/* Change */}
                <TooltipView
                    trigger={
                        <button
                            type="button"
                            onClick={onChangeClick}
                            className="inline-flex items-center justify-center size-8 rounded-full bg-white/90 hover:bg-white text-neutral-700 hover:text-primary-600 transition-colors shadow-sm cursor-pointer"
                        >
                            <Edit className="size-4" />
                        </button>
                    }
                    content={changeLabel}
                />
                {/* Delete */}
                <TooltipView
                    trigger={
                        <button
                            type="button"
                            onClick={onDelete}
                            className="inline-flex items-center justify-center size-8 rounded-full bg-white/90 hover:bg-white text-neutral-700 hover:text-destructive transition-colors shadow-sm cursor-pointer"
                        >
                            <Trash2 className="size-4" />
                        </button>
                    }
                    content={deleteTooltip}
                />
            </div>
        </div>
    );

    if (isPdf) {
        return (
            <div className="border-2 border-dashed border-default rounded h-full min-h-[9rem] max-h-56 flex items-center justify-center relative overflow-hidden">
                <div className="flex flex-col items-center gap-1 text-center p-4">
                    <FileText className="size-12 text-tertiary" />
                    <span className="text-secondary text-xs truncate max-w-full">{file.name}</span>
                    <span className="text-tertiary text-xs">{formatFileSize(file.size)}</span>
                </div>
                <ActionOverlay />
            </div>
        );
    }

    // Image preview
    return (
        <div className="border-2 border-dashed border-default rounded h-full min-h-[9rem] max-h-56 flex items-center justify-center relative overflow-hidden">
            {previewUrl && (
                <img
                    src={previewUrl}
                    className="max-h-full max-w-full object-contain"
                    alt={label}
                />
            )}
            <ActionOverlay />
        </div>
    );
}
//#endregion

//#region Empty state with drag-and-drop zone
interface EmptyStateProps {
    icon: LucideIcon;
    formattedTypes: string;
    formattedSize: string;
    getRootProps?: () => any;
    isDragActive: boolean;
    t: TFunction;
}

function UploadEmptyState({ icon: Icon, formattedTypes, formattedSize, getRootProps, isDragActive, t }: EmptyStateProps) {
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
                {t('fileUpload.dragOrClick', { ns: baseNamespace })}
            </div>
            <div className="text-tertiary text-xs">
                {t('fileUpload.supportsFormats', { ns: baseNamespace, formats: formattedTypes, size: formattedSize })}
            </div>
        </div>
    );
}
//#endregion

//#region Document Upload Field Component
interface DocumentUploadFieldProps {
    label: string;
    tooltip: string;
    file: File | null;
    onDelete: () => void;
    onChangeClick: () => void;
    changeLabel: string;
    deleteTooltip: string;
    allowedFileTypes: string[];
    maxSize: number;
    icon: LucideIcon;
    getInputProps: () => any;
    getRootProps?: () => any;
    isDragActive?: boolean;
    errorMessage?: string;
    required?: boolean;
    t: TFunction;
}

/**
 * Main orchestration component for document uploads handling all states.
 * Manages empty, and preview states with unified styling.
 */
function DocumentUploadField({
    label,
    tooltip,
    file,
    onDelete,
    onChangeClick,
    changeLabel,
    deleteTooltip,
    allowedFileTypes,
    maxSize,
    icon,
    getInputProps,
    getRootProps,
    isDragActive = false,
    errorMessage,
    required = false,
    t,
}: DocumentUploadFieldProps) {
    const formattedSize = formatFileSize(maxSize);
    const formattedTypes = allowedFileTypes.map(ext => ext.toUpperCase()).join(', ');

    return (
        <div className="flex flex-col gap-2 h-full">
            <FieldLabel tooltip={tooltip}>{label}{required && <FieldReqMark />}</FieldLabel>

            <input {...getInputProps()} />

            <div className="flex-1">
                {file ? (
                    <FilePreviewWithActions
                        file={file}
                        label={label}
                        onDelete={onDelete}
                        onChangeClick={onChangeClick}
                        changeLabel={changeLabel}
                        deleteTooltip={deleteTooltip}
                        t={t}
                    />
                ) : (
                    <UploadEmptyState
                        icon={icon}
                        formattedTypes={formattedTypes}
                        formattedSize={formattedSize}
                        getRootProps={getRootProps}
                        isDragActive={isDragActive}
                        t={t}
                    />
                )}
            </div>

            {errorMessage && <FieldError errors={[{ message: errorMessage }]} />}
        </div>
    );
}
//#endregion

//#region Registration Certificate Upload
/**
 * Wrapper for the registration certificate upload logic and state.
 * Connects the store to the UI component with specific configuration.
 */
export function RegistrationCertificateUpload() {
    const store = useDoctorProfileStore();
    const t = store.t;

    return (
        <Observer>
            {() => (
                <ImageUploadContainer
                    onFileSelected={(file) => store.handleRegistrationCertificateSelect(file)}
                    accept={buildAcceptFromExtensions(store.certificateAllowedExtensions)}
                    maxSize={store.certificateMaxFileSize}
                    render={({ open, getInputProps, getRootProps, isDragActive }) => (
                        <Observer>
                            {() => (
                                <DocumentUploadField
                                    label={t('fields.registrationCertificate.labelSelf', { ns: staffManagementNamespace })}
                                    tooltip={t('fields.registrationCertificate.helperTextSelf', { ns: staffManagementNamespace })}
                                    file={store.registrationCertificateFile}
                                    onDelete={() => store.handleRegistrationCertificateSelect(null)}
                                    onChangeClick={open}
                                    changeLabel={t('fields.registrationCertificate.actionChange', { ns: staffManagementNamespace })}
                                    deleteTooltip={t('fields.registrationCertificate.actionDelete', { ns: staffManagementNamespace })}
                                    allowedFileTypes={store.certificateAllowedExtensions}
                                    maxSize={store.certificateMaxFileSize}
                                    icon={FileText}
                                    getInputProps={getInputProps}
                                    getRootProps={getRootProps}
                                    isDragActive={isDragActive}
                                    errorMessage={store.certificateError ?? undefined}
                                    required={true}
                                    t={t}
                                />
                            )}
                        </Observer>
                    )}
                />
            )}
        </Observer>
    );
}
//#endregion

//#region Digital Signature Upload
/**
 * Wrapper for the digital signature upload logic and state.
 * Includes image cropping functionality and specific configuration.
 */
export function DigitalSignatureUpload() {
    const store = useDoctorProfileStore();
    const t = store.t;

    return (
        <Observer>
            {() => (
                <ImagePickerWithCropper
                    onImageSelected={file => store.handleDigitalSignatureSelect(file)}
                    extensions={store.signAllowedExtensions}
                    maxFileSizeInBytes={store.signMaxFileSize}
                    aspectRatio={store.signAspectRatio.width / store.signAspectRatio.height}
                    render={({ open, getInputProps, getRootProps, isDragActive }) => (
                        <Observer>
                            {() => (
                                <DocumentUploadField
                                    label={t('fields.digitalSignature.labelSelf', { ns: staffManagementNamespace })}
                                    tooltip={t('fields.digitalSignature.helperTextSelf', { ns: staffManagementNamespace })}
                                    file={store.digitalSignatureFile}
                                    onDelete={() => store.handleDigitalSignatureSelect(null)}
                                    onChangeClick={open}
                                    changeLabel={t('fields.digitalSignature.actionChange', { ns: staffManagementNamespace })}
                                    deleteTooltip={t('fields.digitalSignature.actionDelete', { ns: staffManagementNamespace })}
                                    allowedFileTypes={store.signAllowedExtensions}
                                    maxSize={store.signMaxFileSize}
                                    icon={Edit}
                                    getInputProps={getInputProps}
                                    getRootProps={getRootProps}
                                    isDragActive={isDragActive}
                                    errorMessage={store.signatureError ?? undefined}
                                    required={true}
                                    t={t}
                                />
                            )}
                        </Observer>
                    )}
                />
            )}
        </Observer>
    );
}
//#endregion
