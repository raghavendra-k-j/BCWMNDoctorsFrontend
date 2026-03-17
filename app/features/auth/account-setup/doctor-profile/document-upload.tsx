import { formatFileSize } from "@/core/utils/file-size-fmt";
import { buildAcceptFromExtensions, getFileTypeFromUrl } from "@/core/utils/file-utils";
import { ImagePickerWithCropper } from "@/features/common/shared/components/image-picker-with-cropper";
import { ImageUploadContainer } from "@/features/common/shared/components/picture-upload-preview";
import { baseNamespace, staffManagementNamespace, staffMgmtNamespace } from "@/i18n/namespaces";
import { serverFileUrl } from "@/infra/api/server-file";
import { FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field";
import { TooltipView } from "@/ui/components/tooltip";
import { DeleteConfirmationTrigger } from "@/ui/components/alert-dialog/delete-confirmation-dialog";
import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import type { LucideIcon } from "lucide-react";
import { Edit, ExternalLink, FileText, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { Observer } from "mobx-react-lite";
import { useDoctorProfileStore } from "./store";


//#region Sub-Components

/**
 * Displays a loading spinner and text during file upload or removal.
 * Used to provide feedback while async operations are in progress.
 */
function UploadLoadingState({ loadingText }: { loadingText: string }) {
    return (
        <div className="border-2 border-dashed border-primary rounded p-4 h-full min-h-[9rem] flex flex-col items-center justify-center text-center bg-primary/5">
            <div className="size-6 border-2 border-primary border-t-transparent rounded-full animate-spin mb-2" />
            <div className="text-primary text-sm font-medium">{loadingText}</div>
        </div>
    );
}

/** Empty state with drag-and-drop zone */
interface EmptyStateProps {
    icon: LucideIcon;
    formattedTypes: string;
    formattedSize: string;
    getRootProps?: () => any;
    isDragActive: boolean;
    t: TFunction;
}

/**
 * Renders the empty state of the upload field with a drag-and-drop zone.
 * Shows the component icon, allowed formats, and max file size.
 */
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

/** Preview for uploaded file with overlaid actions */
interface PreviewWithActionsProps {
    fileUrl: string;
    label: string;
    viewLabel?: string;
    onDelete: () => void;
    onChangeClick: () => void;
    changeLabel: string;
    deleteTooltip: string;
    confirmDelete?: boolean;
    confirmDeleteTitle?: string;
    confirmDeleteDescription?: string | ReactNode;
    t: TFunction;
}

/**
 * Shows the file preview (Image/PDF) with an overlaid action bar.
 * Actions include View (external), Change (re-upload), and Delete.
 */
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
    t,
}: PreviewWithActionsProps) {
    const fileType = getFileTypeFromUrl(fileUrl);
    const isPdf = fileType === "pdf";
    const fullUrl = serverFileUrl(fileUrl);

    // Action buttons overlay
    const ActionOverlay = () => (
        <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/50 via-black/25 to-transparent">
            <div className="flex items-center justify-center gap-2">
                {/* View */}
                <TooltipView
                    trigger={
                        <a
                            href={fullUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center size-8 rounded-full bg-white/90 hover:bg-white text-neutral-700 hover:text-primary-600 transition-colors shadow-sm"
                        >
                            <ExternalLink className="size-4" />
                        </a>
                    }
                    content={viewLabel ?? t('actions.view', { ns: baseNamespace })}
                />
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
                {confirmDelete ? (
                    <DeleteConfirmationTrigger
                        trigger={
                            <button
                                type="button"
                                className="inline-flex items-center justify-center size-8 rounded-full bg-white/90 hover:bg-white text-neutral-700 hover:text-destructive transition-colors shadow-sm cursor-pointer"
                            >
                                <Trash2 className="size-4" />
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
                                className="inline-flex items-center justify-center size-8 rounded-full bg-white/90 hover:bg-white text-neutral-700 hover:text-destructive transition-colors shadow-sm cursor-pointer"
                            >
                                <Trash2 className="size-4" />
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

    // Image preview
    return (
        <div className="border-2 border-dashed border-default rounded h-full min-h-[9rem] max-h-56 flex items-center justify-center relative overflow-hidden">
            <img
                src={fullUrl}
                className="max-h-full max-w-full object-contain"
                alt={label}
            />
            <ActionOverlay />
        </div>
    );
}
//#endregion


//#region Document Upload Field Component
interface DocumentUploadFieldProps {
    label: string;
    tooltip: string;
    fileUrl: string | null | undefined;
    onDelete: () => void;
    onChangeClick: () => void;
    changeLabel: string;
    deleteTooltip: string;
    viewLabel?: string;
    allowedFileTypes: string[];
    maxSize: number;
    icon: LucideIcon;
    getInputProps: () => any;
    getRootProps?: () => any;
    isDragActive?: boolean;
    isLoading?: boolean;
    loadingText?: string;
    errorMessage?: string;
    required?: boolean;
    confirmDelete?: boolean;
    confirmDeleteTitle?: string;
    confirmDeleteDescription?: string | ReactNode;
    t: TFunction;
}

/**
 * Main orchestration component for document uploads handling all states.
 * Manages loading, empty, and preview states with unified styling.
 */
function DocumentUploadField({
    label,
    tooltip,
    fileUrl,
    onDelete,
    onChangeClick,
    changeLabel,
    deleteTooltip,
    viewLabel,
    allowedFileTypes,
    maxSize,
    icon,
    getInputProps,
    getRootProps,
    isDragActive = false,
    isLoading = false,
    loadingText = "Uploading...",
    errorMessage,
    required = false,
    confirmDelete,
    confirmDeleteTitle,
    confirmDeleteDescription,
    t,
}: DocumentUploadFieldProps) {
    const formattedSize = formatFileSize(maxSize);
    const formattedTypes = allowedFileTypes.map(ext => ext.toUpperCase()).join(', ');

    return (
        <div className="flex flex-col gap-2 h-full">
            <FieldLabel tooltip={tooltip}>{label}{required && <FieldReqMark />}</FieldLabel>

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
                            {() => {
                                const staffDetails = store.staffDetails;
                                const certUrl = staffDetails?.doctorDetails?.registrationCertificateUrl;
                                const allowedExtensions = store.certificateAllowedExtensions;
                                const maxFileSize = store.certificateMaxFileSize;
                                return (
                                    <DocumentUploadField
                                        label={t('fields.registrationCertificate.labelSelf', { ns: staffManagementNamespace })}
                                        tooltip={t('fields.registrationCertificate.helperTextSelf', { ns: staffManagementNamespace })}
                                        fileUrl={certUrl}
                                        onDelete={() => store.handleRegistrationCertificateSelect(null)}
                                        onChangeClick={open}
                                        changeLabel={t('fields.registrationCertificate.actionChange', { ns: staffManagementNamespace })}
                                        deleteTooltip={t('fields.registrationCertificate.actionDelete', { ns: staffManagementNamespace })}
                                        viewLabel={t('fields.registrationCertificate.actionView', { ns: staffManagementNamespace })}
                                        allowedFileTypes={allowedExtensions}
                                        maxSize={maxFileSize}
                                        icon={FileText}
                                        getInputProps={getInputProps}
                                        getRootProps={getRootProps}
                                        isDragActive={isDragActive}
                                        isLoading={store.certificateUploadState.isLoading}
                                        loadingText={store.isRemovingCertificate
                                            ? t('messages.removing', { ns: baseNamespace })
                                            : t('messages.uploading', { ns: baseNamespace })}
                                        errorMessage={store.certificateError ?? undefined}
                                        required={store.certificateRequired}
                                        confirmDelete={!!certUrl}
                                        confirmDeleteTitle={t('staffUpsert.certUpload.confirmDelete', { ns: staffMgmtNamespace })}
                                        t={t}
                                    />
                                );
                            }}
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
                            {() => {
                                const staffDetails = store.staffDetails;
                                const url = staffDetails?.doctorDetails?.digitalSignatureUrl;
                                const allowedExtensions = store.signAllowedExtensions;
                                const maxFileSize = store.signMaxFileSize;
                                return (
                                    <DocumentUploadField
                                        label={t('fields.digitalSignature.labelSelf', { ns: staffManagementNamespace })}
                                        tooltip={t('fields.digitalSignature.helperTextSelf', { ns: staffManagementNamespace })}
                                        fileUrl={url}
                                        onDelete={() => store.handleDigitalSignatureSelect(null)}
                                        onChangeClick={open}
                                        changeLabel={t('fields.digitalSignature.actionChange', { ns: staffManagementNamespace })}
                                        deleteTooltip={t('fields.digitalSignature.actionDelete', { ns: staffManagementNamespace })}
                                        viewLabel={t('fields.digitalSignature.actionView', { ns: staffManagementNamespace })}
                                        allowedFileTypes={allowedExtensions}
                                        maxSize={maxFileSize}
                                        icon={Edit}
                                        getInputProps={getInputProps}
                                        getRootProps={getRootProps}
                                        isDragActive={isDragActive}
                                        isLoading={store.signUploadState.isLoading}
                                        loadingText={store.isRemovingSignature
                                            ? t('messages.removing', { ns: baseNamespace })
                                            : t('messages.uploading', { ns: baseNamespace })}
                                        errorMessage={store.signatureError ?? undefined}
                                        required={store.signatureRequired}
                                        confirmDelete={!!url}
                                        confirmDeleteTitle={t('staffUpsert.signUpload.confirmDelete', { ns: staffMgmtNamespace })}
                                        t={t}
                                    />
                                );
                            }}
                        </Observer>
                    )}
                />
            )}
        </Observer>
    );
}
//#endregion
