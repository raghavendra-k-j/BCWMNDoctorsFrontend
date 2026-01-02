import { formatFileSize } from "@/core/utils/file-size-fmt";
import { buildAcceptFromExtensions, getFileTypeFromUrl } from "@/core/utils/file-utils";
import { ImagePickerWithCropper, ImageUploadContainer } from "@/features/shared/components/picture-upload";
import { baseNamespace, staffManagementNamespace } from "@/i18n/namespaces";
import { serverFileUrl } from "@/infra/api/server-file";
import { Button } from "@/ui/components/button";
import { FieldError, FieldLabel } from "@/ui/components/field/field";
import { TooltipView } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import type { LucideIcon } from "lucide-react";
import { Edit, FileText, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { useDoctorProfileStore } from "./store";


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
}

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
    icon: Icon,
    getInputProps,
    getRootProps,
    isDragActive = false,
    isLoading = false,
    loadingText = "Uploading...",
    errorMessage,
}: DocumentUploadFieldProps) {
    const { t } = useTranslation(baseNamespace);
    const fileType = getFileTypeFromUrl(fileUrl);
    const isImage = fileType === "image";
    const isPdf = fileType === "pdf";

    const formattedSize = formatFileSize(maxSize);
    const formattedTypes = allowedFileTypes.map(ext => ext.toUpperCase()).join(', ');

    return (
        <div className="flex flex-col gap-2">
            <FieldLabel tooltip={tooltip}>{label}</FieldLabel>

            <input {...getInputProps()} />

            {isLoading ? (
                <div className="border-2 border-dashed border-primary rounded p-4 h-32 flex flex-col items-center justify-center text-center bg-primary/5">
                    <div className="size-6 border-2 border-primary border-t-transparent rounded-full animate-spin mb-2" />
                    <div className="text-primary text-sm font-medium">{loadingText}</div>
                </div>
            ) : fileUrl ? (
                <div className="flex flex-col gap-3">
                    {/* Preview */}
                    <div className="border-2 border-dashed border-default rounded p-4 h-32 flex items-center justify-center">
                        {isImage ? (
                            <img src={serverFileUrl(fileUrl)} className="max-h-28 object-contain rounded" alt={label} />
                        ) : isPdf ? (
                            <div className="flex flex-col items-center gap-2 text-center">
                                <FileText className="size-10 text-tertiary" />
                                <a
                                    className="text-primary underline font-medium text-sm"
                                    href={serverFileUrl(fileUrl)}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    {viewLabel}
                                </a>
                            </div>
                        ) : (
                            <img src={serverFileUrl(fileUrl)} className="object-contain max-h-full max-w-full" alt={label} />
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                        {/* Delete Icon */}
                        <TooltipView
                            trigger={
                                <Button
                                    type="button"
                                    variant="destructive-outline"
                                    size="icon"
                                    onClick={onDelete}
                                >
                                    <Trash2 className="size-4" />
                                </Button>
                            }
                            content={deleteTooltip}
                        />
                        {/* Change Button */}
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onChangeClick}
                            className="flex-1"
                        >
                            {changeLabel}
                        </Button>
                    </div>

                </div>
            ) : (
                <div
                    {...(getRootProps?.() ?? {})}
                    className={cn(
                        "border-2 border-dashed border-default rounded p-4 h-32 flex flex-col items-center justify-center text-center cursor-pointer transition-colors",
                        isDragActive ? "border-primary bg-primary-50" : "hover:border-primary"
                    )}
                >
                    <Icon className="size-8 text-tertiary mb-2" />
                    <div className="text-secondary text-sm font-medium">
                        {t('fileUpload.dragOrClick')}
                    </div>
                    <div className="text-tertiary text-xs">
                        {t('fileUpload.supportsFormats', { formats: formattedTypes, size: formattedSize })}
                    </div>
                </div>
            )}

            {/* Error Message */}
            {errorMessage && <FieldError errors={[{ message: errorMessage }]} />}
        </div>
    );
}
//#endregion


//#region Registration Certificate Upload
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
