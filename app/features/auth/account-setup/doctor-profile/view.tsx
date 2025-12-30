import { formatFileSize } from "@/core/utils/file-size-fmt";
import { MEDICAL_CERT_ALLOWED_FILE_TYPES, MEDICAL_CERT_MAX_SIZE, SIGNATURE_ALLOWED_EXTENSIONS, SIGNATURE_ALLOWED_FILE_TYPES, SIGNATURE_MAX_SIZE } from "@/domain/common/const/staff-const";
import { ImagePickerWithCropper, ImageUploadContainer, useImagePickerWithCropper } from "@/features/shared/components/picture-upload";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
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


//#region Doctor Profile Step View
export function DoctorProfileStepView() {
    const accountSetupStore = useAccountSetupStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);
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
                <AuthFormContainer className="max-w-2xl">
                    <AuthFormHeader
                        icon={Stethoscope}
                        title={t("doctorProfile.title")}
                        subtitle={t("doctorProfile.description")}
                    />
                    <DoctorProfileForm />
                </AuthFormContainer>
            </DoctorProfileContext.Provider>
        </AuthMainContainer>
    );
}
//#endregion


//#region Doctor Profile Form
function DoctorProfileForm() {
    const store = useDoctorProfileStore();
    const { t } = useTranslation(authNamespace);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await store.submitProfile();
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Professional Details */}
            <div className="grid grid-cols-1 gap-4">
                {/* Qualification & Speciality - side by side on lg */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <TextFormField
                        id="input-qualification"
                        label={t("doctorProfile.fields.qualification.label")}
                        placeholder={t("doctorProfile.fields.qualification.placeholder")}
                        field={store.qualification}
                    />

                    <TextFormField
                        id="input-speciality"
                        label={t("doctorProfile.fields.speciality.label")}
                        placeholder={t("doctorProfile.fields.speciality.placeholder")}
                        field={store.speciality}
                    />
                </div>

                <TextFormField
                    id="input-registration-number"
                    label={t("doctorProfile.fields.registrationNumber.label")}
                    placeholder={t("doctorProfile.fields.registrationNumber.placeholder")}
                    field={store.registrationNo}
                />

                {/* Career Start Date & Experience - side by side */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <DateFormField
                        id="input-career-start-date"
                        label={t("doctorProfile.fields.careerStart.label")}
                        placeholder={t("doctorProfile.fields.careerStart.placeholder")}
                        field={store.careerStartDate}
                    />

                    <TextFormField
                        id="input-experience"
                        label={t("doctorProfile.fields.experience.label")}
                        placeholder={t("doctorProfile.fields.experience.placeholder")}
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
                    const isLoading = store.isSubmitting;
                    return (
                        <Button
                            type="submit"
                            size="lg"
                            className="w-full"
                            loading={isLoading}
                        >
                            {t("doctorProfile.actions.saveAndContinue")}
                            {!isLoading && <ArrowRight className="size-4" />}
                        </Button>
                    );
                }}
            </Observer>

            {/* Error Message */}
            <Observer>
                {() => {
                    if (store.submitState.isError) {
                        return (
                            <p className="text-sm text-destructive text-center">
                                {store.submitState.error?.message}
                            </p>
                        );
                    }
                    return null;
                }}
            </Observer>
        </form>
    );
}
//#endregion


//#region Registration Certificate Upload
function RegistrationCertificateUpload() {
    const store = useDoctorProfileStore();
    return (
        <ImageUploadContainer
            onFileSelected={(file) => store.handleRegistrationCertificateSelect(file)}
            accept={{ 'application/pdf': ['.pdf'], 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'] }}
            maxSize={MEDICAL_CERT_MAX_SIZE}
            render={({ open, getInputProps }) => <RegistrationCertificateContent openFileDialog={open} getInputProps={getInputProps} />}
        />
    );
}

function RegistrationCertificateContent({ openFileDialog, getInputProps }: { openFileDialog: () => void; getInputProps: () => any }) {
    const store = useDoctorProfileStore();
    const { t } = useTranslation(authNamespace);

    return (
        <Observer>
            {() => {
                const staffDetails = store.staffDetails;
                const certUrl = staffDetails?.doctorDetails?.registrationCertificateUrl;
                const isImage = !!certUrl && (certUrl.endsWith('.jpg') || certUrl.endsWith('.jpeg') || certUrl.endsWith('.png'));
                return (
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium">{t('doctorProfile.media.certificate.label')}</label>
                        <input {...getInputProps()} />

                        {certUrl ? (
                            <div className="flex flex-col gap-3">
                                {/* Certificate Preview */}
                                <div className="border-2 border-dashed border-default rounded p-4 h-32 flex items-center justify-center">
                                    {isImage ? (
                                        <img src={serverFileUrl(certUrl)} className="max-h-28 object-contain rounded" />
                                    ) : (
                                        <div className="flex flex-col items-center gap-2 text-center">
                                            <FileText className="size-10 text-tertiary" />
                                            <a
                                                className="text-primary underline font-medium text-sm"
                                                href={serverFileUrl(certUrl)}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                {t('doctorProfile.media.certificate.view')}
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
                                                onClick={() => store.handleRegistrationCertificateSelect(null)}
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        }
                                        content={t('doctorProfile.media.certificate.delete')}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={openFileDialog}
                                        className="flex-1"
                                    >
                                        {t('doctorProfile.media.certificate.change')}
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <div
                                className="border-2 border-dashed border-default rounded p-4 h-32 flex flex-col items-center justify-center text-center cursor-pointer hover:border-primary transition-colors"
                                onClick={openFileDialog}
                            >
                                <FileText className="size-10 text-tertiary mb-2" />
                                <div className="text-tertiary text-xs">
                                    {`Supports ${MEDICAL_CERT_ALLOWED_FILE_TYPES.join(', ')} `}
                                    <span className="whitespace-nowrap">{`up to ${formatFileSize(MEDICAL_CERT_MAX_SIZE)}`}</span>
                                </div>
                                <div className="text-tertiary text-xs font-semibold mt-2">
                                    {t('doctorProfile.media.certificate.placeholder')}
                                </div>
                            </div>
                        )}
                    </div>
                );
            }}
        </Observer>
    );
}
//#endregion


//#region Digital Signature Upload
function DigitalSignatureUpload() {
    const store = useDoctorProfileStore();
    return (
        <ImagePickerWithCropper
            onImageSelected={file => store.handleDigitalSignatureSelect(file)}
            extensions={SIGNATURE_ALLOWED_EXTENSIONS.map((e: string) => e.replace('.', ''))}
            maxFileSizeInBytes={SIGNATURE_MAX_SIZE}
            aspectRatio={4}
        >
            <DigitalSignatureContent />
        </ImagePickerWithCropper>
    );
}

function DigitalSignatureContent() {
    const { open: openFileDialog, getInputProps, getRootProps, isDragActive } = useImagePickerWithCropper();
    const store = useDoctorProfileStore();
    const { t } = useTranslation(authNamespace);

    return (
        <Observer>
            {() => {
                const staffDetails = store.staffDetails;
                const url = staffDetails?.doctorDetails?.digitalSignatureUrl;
                return (
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium">{t('doctorProfile.media.signature.label')}</label>
                        <input {...getInputProps()} />

                        {url ? (
                            <div className="flex flex-col gap-3">
                                {/* Signature Preview */}
                                <div className="border-2 border-dashed border-default rounded p-4 h-32 flex items-center justify-center">
                                    <img src={serverFileUrl(url)} className="object-contain max-h-full max-w-full" />
                                </div>

                                {/* Action Buttons */}
                                <div className="flex gap-3">
                                    <TooltipView
                                        trigger={
                                            <Button
                                                type="button"
                                                variant="destructive-outline"
                                                size="icon"
                                                onClick={() => store.handleDigitalSignatureSelect(null)}
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        }
                                        content={t('doctorProfile.media.signature.delete')}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="flex-1"
                                        onClick={openFileDialog}
                                    >
                                        {t('doctorProfile.media.signature.change')}
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <div
                                {...getRootProps()}
                                className={cn(
                                    "border-2 border-dashed border-default rounded p-4 h-32 flex flex-col items-center justify-center text-center cursor-pointer transition-colors",
                                    isDragActive ? "border-primary bg-primary-50" : "hover:border-primary"
                                )}
                                onClick={openFileDialog}
                            >
                                <Edit className="size-8 text-tertiary mb-2" />
                                <div className="text-tertiary text-xs">
                                    {`Supports ${SIGNATURE_ALLOWED_FILE_TYPES.join(', ')} `}
                                    <span className="whitespace-nowrap">{`up to ${formatFileSize(SIGNATURE_MAX_SIZE)}`}</span>
                                </div>
                                <div className="text-tertiary text-xs font-semibold mt-1">
                                    {t('doctorProfile.media.signature.placeholder')}
                                </div>
                            </div>
                        )}
                    </div>
                );
            }}
        </Observer>
    );
}
//#endregion
