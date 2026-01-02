import { authNamespace, baseNamespace, staffManagementNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { sentenceTextFormatter } from "@/ui/input-formatters/base-formatters";
import { DataStatus } from "@/ui/utils/data-state";
import { Stethoscope } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { AuthFormContainer, AuthFormHeader, AuthMainContainer, AuthPageError, AuthPageLoader } from "../../components/auth-page-components";
import { useAccountSetupStore } from "../context";
import { DigitalSignatureUpload, RegistrationCertificateUpload } from "./document-upload";
import { DoctorProfileContext, DoctorProfileStore, useDoctorProfileStore } from "./store";
import { FieldLabel, FieldReqMark } from "@/ui/components/field";


//#region Doctor Profile Step View
export function DoctorProfileStepView() {
    const accountSetupStore = useAccountSetupStore();
    const { t } = useTranslation([authNamespace, staffManagementNamespace, baseNamespace]);

    // Store Initialization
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
        <AuthMainContainer>
            <DoctorProfileContext.Provider value={store}>
                <AuthFormContainer className="max-w-2xl">
                    {/* Hero Section */}
                    <AuthFormHeader
                        icon={Stethoscope}
                        title={t("doctorProfile.title", { ns: authNamespace })}
                        subtitle={t("doctorProfile.description", { ns: authNamespace })}
                    />
                    {/* Main Form */}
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

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await store.submitForm();
    };
    return (
        <form onSubmit={handleFormSubmit} className="space-y-6">
            {/* Qualification & Speciality */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <TextFormField
                    id="input-qualification"
                    label={t("fields.qualification.labelSelf", { ns: staffManagementNamespace })}
                    placeholder={t("fields.qualification.placeholderSelf", { ns: staffManagementNamespace })}
                    field={store.qualification}
                    required
                    inputFormatters={[sentenceTextFormatter()]}
                />

                <TextFormField
                    id="input-speciality"
                    label={t("fields.speciality.labelSelf", { ns: staffManagementNamespace })}
                    placeholder={t("fields.speciality.placeholderSelf", { ns: staffManagementNamespace })}
                    field={store.speciality}
                    required
                    inputFormatters={[sentenceTextFormatter()]}
                />
            </div>

            {/* Medical Registration Number */}
            <TextFormField
                id="input-registration-number"
                label={t("fields.registrationNumber.labelSelf", { ns: staffManagementNamespace })}
                placeholder={t("fields.registrationNumber.placeholderSelf", { ns: staffManagementNamespace })}
                description={t("fields.registrationNumber.helperTextSelf", { ns: staffManagementNamespace })}
                field={store.registrationNo}
                required
                inputFormatters={[sentenceTextFormatter()]}
            />

            {/* Career Start Date & Experience */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <DateFormField
                    id="input-career-start-date"
                    label={t("fields.careerStartDate.labelSelf", { ns: staffManagementNamespace })}
                    placeholder={t("fields.careerStartDate.placeholderSelf", { ns: staffManagementNamespace })}
                    field={store.careerStartDate}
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
                    <div className="flex flex-col gap-3">
                        <Button
                            type="submit"
                            size="lg"
                            className="w-full"
                            loading={store.submitState.isLoading}
                        >
                            {t("doctorProfile.actionSave", { ns: authNamespace })}
                        </Button>
                        {store.canSkip && (
                            <Button
                                type="button"
                                variant="outline"
                                className="w-full"
                                onClick={() => store.skipProfileSetup()}
                                disabled={store.skipState.isLoading}
                                loading={store.skipState.isLoading}
                            >
                                {t("actions.skipVerification", { ns: authNamespace })}
                            </Button>
                        )}
                    </div>
                )}
            </Observer>
        </form>
    );
}
//#endregion