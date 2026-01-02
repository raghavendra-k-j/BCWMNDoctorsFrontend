import { formatInputDateString } from "@/core/utils/date-input-format";
import { formatFileSize } from "@/core/utils/file-size-fmt";
import { ImagePickerWithCropper, ImageUploadContainer, useImagePickerWithCropper } from "@/features/shared/components/picture-upload";
import { authNamespace, baseNamespace, staffManagementNamespace } from "@/i18n/namespaces";
import { serverFileUrl } from "@/infra/api/server-file";
import { Button } from "@/ui/components/button";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TooltipView } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { ArrowRight, Edit, FileText, Stethoscope, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { AuthFormContainer, AuthFormHeader, AuthMainContainer } from "../../components/auth-page-components";
import { useAccountSetupStore } from "../context";
import { DoctorProfileContext, DoctorProfileStore, useDoctorProfileStore } from "./store";
import { FieldLabel, FieldReqMark } from "@/ui/components/field";


//#region Doctor Profile Step View
export function DoctorProfileStepView() {
    const accountSetupStore = useAccountSetupStore();
    const { t } = useTranslation([authNamespace, staffManagementNamespace, baseNamespace]);
    const store = useMemo(() => new DoctorProfileStore({
        accountSetupStore: accountSetupStore,
        t: t,
    }), [accountSetupStore]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <AuthMainContainer>
            <DoctorProfileContext.Provider value={store}>
                <AuthFormContainer className="max-w-3xl">
                    <AuthFormHeader
                        icon={Stethoscope}
                        title={t("doctorProfile.title", { ns: authNamespace })}
                        subtitle={t("doctorProfile.description", { ns: authNamespace })}
                    />
                    <Observer>
                        {() => {
                            if (store.initDataState.isLoading) {
                                return (
                                    <div className="flex justify-center items-center py-12">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                                    </div>
                                );
                            }
                            if (store.initDataState.isError) {
                                return (
                                    <div className="text-center py-12">
                                        <p className="text-destructive">{store.initDataState.error?.message}</p>
                                        <Button onClick={() => store.loadInitData()} className="mt-4">
                                            {t("actions.retry", { ns: baseNamespace })}
                                        </Button>
                                    </div>
                                );
                            }
                            return <DoctorProfileForm />;
                        }}
                    </Observer>
                </AuthFormContainer>
            </DoctorProfileContext.Provider>
        </AuthMainContainer>
    );
}
//#endregion


//#region Doctor Profile Form
function DoctorProfileForm() {
    const store = useDoctorProfileStore();
    const t = store.t;
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await store.submitProfile();
    };
    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 gap-4">

                {/* Qualification & Speciality */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <TextFormField
                        required
                        id="input-qualification"
                        label={t("fields.qualification.label", { ns: staffManagementNamespace })}
                        placeholder={t("fields.qualification.placeholder", { ns: staffManagementNamespace })}
                        field={store.qualification}
                    />
                    <TextFormField
                        required
                        id="input-speciality"
                        label={t("fields.speciality.label", { ns: staffManagementNamespace })}
                        placeholder={t("fields.speciality.placeholder", { ns: staffManagementNamespace })}
                        field={store.speciality}
                    />
                </div>

                {/* Registration Number */}
                <TextFormField
                    required
                    id="input-registration-number"
                    label={t("fields.registrationNumber.label", { ns: staffManagementNamespace })}
                    placeholder={t("fields.registrationNumber.placeholder", { ns: staffManagementNamespace })}
                    field={store.registrationNo}
                />

                {/* Career Start Date & Experience */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <DateFormField
                        required
                        id="input-career-start-date"
                        label={t("fields.careerStart.label", { ns: staffManagementNamespace })}
                        placeholder={t("fields.careerStart.placeholder", { ns: staffManagementNamespace })}
                        field={store.careerStartDate}
                        max={formatInputDateString(new Date())}
                    />

                    <TextFormField
                        required
                        id="input-experience"
                        label={t("fields.experience.label", { ns: staffManagementNamespace })}
                        placeholder={t("fields.experience.placeholder", { ns: staffManagementNamespace })}
                        field={store.yearsOfExperience}
                        disabled
                    />
                </div>
            </div>

            {/* Media Uploads */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <RegistrationCertificateUpload />
                <DigitalSignatureUpload />
            </div>

            {/* Submit Button */}
            <Observer>
                {() => {
                    return (
                        <Button
                            type="submit"
                            size="lg"
                            className="w-full"
                            loading={store.isSubmitting}
                        >
                            {t("actions.saveAndContinue", { ns: baseNamespace })}
                            {store.isSubmitting && <ArrowRight className="size-4" />}
                        </Button>
                    );
                }}
            </Observer>
        </form>
    );
}
//#endregion

//#region Document Upload Field (Reusable for Certificate & Signature)
interface DocumentUploadFieldProps {
    label: string;
    required: boolean;
    fileUrl: string | null | undefined;
    onFileSelect: (file: File | null) => void;
    openFileDialog: () => void;
    getInputProps: () => any;
    getRootProps?: () => any;
    isDragActive?: boolean;
    icon: React.ElementType;
    maxFileSize: number;
    supportedFormats: string;
    errorMessage?: string | null;
    translations: {
        placeholder: string;
        view: string;
        change: string;
        delete: string;
    };
}

function DocumentUploadField({
    label,
    required,
    fileUrl,
    onFileSelect,
    openFileDialog,
    getInputProps,
    getRootProps,
    isDragActive = false,
    icon: Icon,
    maxFileSize,
    supportedFormats,
    errorMessage,
    translations,
}: DocumentUploadFieldProps) {
    const isImage = !!fileUrl && /\.(jpg|jpeg|png)$/i.test(fileUrl);

    return (
        <div className="flex flex-col gap-2">
            <FieldLabel>{label} {required && <FieldReqMark />}</FieldLabel>
            <input {...getInputProps()} />

            {fileUrl ? (
                <div className="flex flex-col gap-3">
                    {/* Preview */}
                    <div className="border-2 border-dashed border-default rounded p-4 h-32 flex items-center justify-center">
                        {isImage ? (
                            <img src={serverFileUrl(fileUrl)} className="max-h-28 object-contain rounded" alt={label} />
                        ) : (
                            <div className="flex flex-col items-center gap-2 text-center">
                                <Icon className="size-10 text-tertiary" />
                                <a
                                    className="text-primary underline font-medium text-sm"
                                    href={serverFileUrl(fileUrl)}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    {translations.view}
                                </a>
                            </div>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                        <TooltipView
                            trigger={
                                <Button
                                    type="button"
                                    variant="destructive-outline"
                                    size="icon"
                                    onClick={() => onFileSelect(null)}
                                >
                                    <Trash2 className="size-4" />
                                </Button>
                            }
                            content={translations.delete}
                        />
                        <Button
                            type="button"
                            variant="outline"
                            onClick={openFileDialog}
                            className="flex-1"
                        >
                            {translations.change}
                        </Button>
                    </div>
                </div>
            ) : (
                <div
                    {...(getRootProps?.() ?? {})}
                    className={cn(
                        "border-2 border-dashed border-default rounded p-4 h-32 flex flex-col items-center justify-center text-center cursor-pointer transition-colors",
                        isDragActive ? "border-primary bg-primary-50" : "hover:border-primary",
                        errorMessage && "border-destructive"
                    )}
                    onClick={openFileDialog}
                >
                    <Icon className="size-8 text-tertiary mb-2" />
                    <div className="text-tertiary text-xs">
                        {supportedFormats}
                        <span className="whitespace-nowrap">{` up to ${formatFileSize(maxFileSize)}`}</span>
                    </div>
                    <div className="text-tertiary text-xs font-semibold mt-1">
                        {translations.placeholder}
                    </div>
                </div>
            )}
            
            {/* Error Message */}
            {errorMessage && (
                <p className="text-xs text-destructive">{errorMessage}</p>
            )}
        </div>
    );
}
//#endregion


//#region Registration Certificate Upload
function RegistrationCertificateUpload() {
    const store = useDoctorProfileStore();
    const { t } = useTranslation(staffManagementNamespace);

    return (
        <ImageUploadContainer
            onFileSelected={(file) => store.handleRegistrationCertificateSelect(file)}
            accept={{ 'application/pdf': ['.pdf'], 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'] }}
            maxSize={store.policy.registrationCertificateMaxFileSizeInBytes}
            render={({ open, getInputProps }) => (
                <Observer>
                    {() => (
                        <DocumentUploadField
                            required={store.policy.registrationCertificateRequired}
                            label={t('fields.registrationCertificate.label')}
                            fileUrl={store.staffDetails?.doctorDetails?.registrationCertificateUrl}
                            onFileSelect={(file) => store.handleRegistrationCertificateSelect(file)}
                            openFileDialog={open}
                            getInputProps={getInputProps}
                            icon={FileText}
                            maxFileSize={store.policy.registrationCertificateMaxFileSizeInBytes}
                            supportedFormats={t('fields.registrationCertificate.supportedFormats')}
                            errorMessage={store.certificateErrorMessage}
                            translations={{
                                placeholder: t('fields.registrationCertificate.placeholder'),
                                view: t('fields.registrationCertificate.view'),
                                change: t('fields.registrationCertificate.change'),
                                delete: t('fields.registrationCertificate.delete'),
                            }}
                        />
                    )}
                </Observer>
            )}
        />
    );
}
//#endregion


//#region Digital Signature Upload
function DigitalSignatureUpload() {
    const store = useDoctorProfileStore();
    const { t } = useTranslation(staffManagementNamespace);

    return (
        <ImagePickerWithCropper
            onImageSelected={file => store.handleDigitalSignatureSelect(file)}
            extensions={store.policy.digitalSignatureAllowedExtensions.map((e: string) => e.replace('.', ''))}
            maxFileSizeInBytes={store.policy.digitalSignatureMaxFileSizeInBytes}
            aspectRatio={4}
        >
            <DigitalSignatureContent t={t} />
        </ImagePickerWithCropper>
    );
}

function DigitalSignatureContent({ t }: { t: (key: string) => string }) {
    const { open: openFileDialog, getInputProps, getRootProps, isDragActive } = useImagePickerWithCropper();
    const store = useDoctorProfileStore();

    return (
        <Observer>
            {() => (
                <DocumentUploadField
                    required={store.policy.digitalSignatureRequired}
                    label={t('fields.digitalSignature.label')}
                    fileUrl={store.staffDetails?.doctorDetails?.digitalSignatureUrl}
                    onFileSelect={(file) => store.handleDigitalSignatureSelect(file)}
                    openFileDialog={openFileDialog}
                    getInputProps={getInputProps}
                    getRootProps={getRootProps}
                    isDragActive={isDragActive}
                    icon={Edit}
                    maxFileSize={store.policy.digitalSignatureMaxFileSizeInBytes}
                    supportedFormats={t('fields.digitalSignature.supportedFormats')}
                    errorMessage={store.signatureErrorMessage}
                    translations={{
                        placeholder: t('fields.digitalSignature.placeholder'),
                        view: t('fields.digitalSignature.view'),
                        change: t('fields.digitalSignature.change'),
                        delete: t('fields.digitalSignature.delete'),
                    }}
                />
            )}
        </Observer>
    );
}
//#endregion
