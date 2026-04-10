import { formatInputDateString } from "@/core/utils/date-input-format";
import { ComponentError } from "@/features/common/shared/components/component-error";
import { ComponentLoader } from "@/features/common/shared/components/component-loader";
import { authNamespace, baseNamespace, staffManagementNamespace } from "@/i18n/namespaces";
import { DataStatus } from "@/ui/utils/data-state";
import { Button } from "@/ui/components/button";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { lengthLimitingFormatter } from "@/ui/input-formatters";
import { sentenceTextFormatter } from "@/ui/input-formatters/base-formatters";
import { Check, Stethoscope } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { motion } from "motion/react";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { AuthFormCard, AuthFormHeader } from "../../components/auth-page-container";
import { useAccountSetupV2Store } from "../store";
import { DigitalSignatureUpload, RegistrationCertificateUpload } from "./document-upload";
import { DoctorProfileContext, DoctorProfileStore } from "./store";

//#region Doctor Profile Step View
/**
 * Orchestrates the doctor profile setup step, managing store lifecycle.
 * Loads existing doctor profile data for pre-population.
 */
export function DoctorProfileStepView() {
    const accountSetupV2Store = useAccountSetupV2Store();
    const { t } = useTranslation([authNamespace, staffManagementNamespace, baseNamespace]);

    // Store Creation
    const store = useMemo(() => new DoctorProfileStore({
        accountSetupV2Store: accountSetupV2Store,
        t: t,
    }), [accountSetupV2Store, t]);

    // Store Lifecycle
    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await store.submitForm();
    };

    return (
        <DoctorProfileContext.Provider value={store}>
            <Observer>
                {() => {
                    const loadState = store.initDataLoadState;

                    switch (loadState.state) {
                        case DataStatus.INIT:
                        case DataStatus.LOADING:
                            return (
                                <AuthFormCard>
                                    <ComponentLoader />
                                </AuthFormCard>
                            );
                        case DataStatus.ERROR:
                            return (
                                <AuthFormCard>
                                    <ComponentError
                                        error={loadState.error!}
                                        onRetry={() => store.loadInitData()}
                                    />
                                </AuthFormCard>
                            );
                        case DataStatus.LOADED:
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
                                                <Stethoscope className="size-6" style={{ color: "var(--color-primary-500)" }} />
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
                                                maxLength={store.qualificationMaxLength}
                                                inputFormatters={[sentenceTextFormatter(), lengthLimitingFormatter(store.qualificationMaxLength)]}
                                            />

                                            <TextFormField
                                                id="input-speciality"
                                                label={t("fields.speciality.labelSelf", { ns: staffManagementNamespace })}
                                                placeholder={t("fields.speciality.placeholderSelf", { ns: staffManagementNamespace })}
                                                tooltip={t("fields.speciality.helperTextSelf", { ns: staffManagementNamespace })}
                                                field={store.speciality}
                                                required
                                                maxLength={store.specialityMaxLength}
                                                inputFormatters={[sentenceTextFormatter(), lengthLimitingFormatter(store.specialityMaxLength)]}
                                            />
                                        </div>

                                        {/* Medical Registration Number, Career Start Date & Experience */}
                                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                                            <TextFormField
                                                id="input-registration-number"
                                                label={t("fields.registrationNumber.labelSelf", { ns: staffManagementNamespace })}
                                                placeholder={t("fields.registrationNumber.placeholderSelf", { ns: staffManagementNamespace })}
                                                tooltip={t("fields.registrationNumber.helperTextSelf", { ns: staffManagementNamespace })}
                                                field={store.registrationNo}
                                                required
                                                maxLength={store.registrationNoMaxLength}
                                                inputFormatters={[sentenceTextFormatter(), lengthLimitingFormatter(store.registrationNoMaxLength)]}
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
                                                <div className="flex justify-end pt-4">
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
                }}
            </Observer>
        </DoctorProfileContext.Provider>
    );
}
//#endregion
