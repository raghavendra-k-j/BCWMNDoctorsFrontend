import { formatInputDateString } from "@/core/utils/date-input-format";
import { authNamespace, baseNamespace, staffManagementNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { sentenceTextFormatter } from "@/ui/input-formatters/base-formatters";
import { DataStatus } from "@/ui/utils/data-state";
import { Check, Stethoscope } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { motion } from "motion/react";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { AuthFormCard, AuthFormHeader, AuthPageError, AuthPageLoader } from "../../components/auth-page-container";
import { useAccountSetupStore } from "../context";
import { DigitalSignatureUpload, RegistrationCertificateUpload } from "./document-upload";
import { DoctorProfileContext, DoctorProfileStore, useDoctorProfileStore } from "./store";


//#region Doctor Profile Step View
/**
 * Orchestrates the doctor profile setup step, managing store lifecycle and loading states.
 * Integrates with AccountSetupStore to handle data initialization and error boundaries.
 */
export function DoctorProfileStepView() {
    const accountSetupStore = useAccountSetupStore();
    const { t } = useTranslation([authNamespace, staffManagementNamespace, baseNamespace]);

    // Store Creation
    const store = useMemo(() => new DoctorProfileStore({
        accountSetupStore: accountSetupStore,
        t: t,
    }), [accountSetupStore]);

    // Store Lifecycle
    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <DoctorProfileContext.Provider value={store}>
            <Observer>
                {() => {
                    const initDataState = store.initDataState;
                    switch (initDataState.state) {
                        case DataStatus.INIT:
                        case DataStatus.LOADING:
                            return <AuthPageLoader />;
                        case DataStatus.ERROR:
                            return (
                                <AuthPageError
                                    appError={initDataState.error}
                                    onRetry={() => store.loadInitData()}
                                />
                            );
                        case DataStatus.LOADED:
                            return <DoctorProfileForm />;
                        default:
                            return null;
                    }
                }}
            </Observer>
        </DoctorProfileContext.Provider>
    );
}
//#endregion


//#region Doctor Profile Form
/**
 * Renders the form for collecting professional details like qualification and registration.
 * Handles form submission, validation, and layout for various input fields and uploads.
 */
function DoctorProfileForm() {
    const store = useDoctorProfileStore();
    const t = store.t;

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await store.submitForm();
    };

    return (
        <AuthFormCard>
            <AuthFormHeader
                icon={
                    <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{
                            type: "spring",
                            stiffness: 260,
                            damping: 20
                        }}
                    >
                        <Stethoscope className="size-6 text-primary-600" />
                    </motion.div>
                }
                title={t("doctorProfile.title", { ns: authNamespace })}
                description={t("doctorProfile.description", { ns: authNamespace })}
            />
            <form onSubmit={handleFormSubmit} className="space-y-6">

                {/* Qualification & Speciality */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <TextFormField
                        id="input-qualification"
                        label={t("fields.qualification.labelSelf", { ns: staffManagementNamespace })}
                        placeholder={t("fields.qualification.placeholderSelf", { ns: staffManagementNamespace })}
                        tooltip={t("fields.qualification.helperTextSelf", { ns: staffManagementNamespace })}
                        field={store.qualification}
                        required
                        inputFormatters={[sentenceTextFormatter()]}
                    />

                    <TextFormField
                        id="input-speciality"
                        label={t("fields.speciality.labelSelf", { ns: staffManagementNamespace })}
                        placeholder={t("fields.speciality.placeholderSelf", { ns: staffManagementNamespace })}
                        tooltip={t("fields.speciality.helperTextSelf", { ns: staffManagementNamespace })}
                        field={store.speciality}
                        required
                        inputFormatters={[sentenceTextFormatter()]}
                    />
                </div>

                {/* Medical Registration Number, Career & Experience */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <TextFormField
                        id="input-registration-number"
                        label={t("fields.registrationNumber.labelSelf", { ns: staffManagementNamespace })}
                        placeholder={t("fields.registrationNumber.placeholderSelf", { ns: staffManagementNamespace })}
                        tooltip={t("fields.registrationNumber.helperTextSelf", { ns: staffManagementNamespace })}
                        field={store.registrationNo}
                        required
                        inputFormatters={[sentenceTextFormatter()]}
                    />

                    <DateFormField
                        id="input-career-start-date"
                        label={t("fields.careerStartDate.labelSelf", { ns: staffManagementNamespace })}
                        placeholder={t("fields.careerStartDate.placeholderSelf", { ns: staffManagementNamespace })}
                        field={store.careerStartDate}
                        max={formatInputDateString(new Date())}
                        required
                    />

                    <TextFormField
                        id="input-experience"
                        label={t("fields.experience.labelSelf", { ns: staffManagementNamespace })}
                        placeholder={t("fields.experience.placeholderSelf", { ns: staffManagementNamespace })}
                        field={store.yearsOfExperience}
                        disabled
                    />
                </div>

                {/* Media Uploads */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <RegistrationCertificateUpload />
                    <DigitalSignatureUpload />
                </div>

                {/* Submit Button */}
                <Observer>
                    {() => (
                        <div className="flex flex-col-reverse lg:flex-row lg:justify-end gap-3 pt-4">
                            {store.canSkip && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full lg:w-auto"
                                    onClick={() => store.skipProfileSetup()}
                                    disabled={store.isSkipping}
                                    loading={store.isSkipping}
                                >
                                    {t("actions.skipForNow", { ns: baseNamespace })}
                                </Button>
                            )}
                            <Button
                                type="submit"
                                size="lg"
                                className="w-full lg:w-auto"
                                loading={store.isSubmitting}
                            >
                                <Check className="size-5 mr-2" />
                                {t("doctorProfile.actionSave", { ns: authNamespace })}
                            </Button>
                        </div>
                    )}
                </Observer>
            </form>
        </AuthFormCard>
    );
}
//#endregion