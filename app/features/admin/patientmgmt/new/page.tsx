import { calculateAge } from "@/domain/common/utils/calender-util";
import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import {
    DetailPanelCard,
    DetailPanelContent,
    DetailPanelHeader,
    DetailPanelTitle,
} from "@/features/shared/components/card/detail-panel-card";
import { UnsavedChangesGuard } from "@/features/shared/components/unsaved";
import { adminPatientsListRoute } from "@/features/shared/routes/admin-routes";
import { commonNamespace, patientMgmtNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { PhoneFormField } from "@/ui/components/phone-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { hospitalNumberFormatter } from "@/ui/input-formatters/patient-formatters";
import { cn } from "@/ui/utils/cn";
import { Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { NewPatientContext, NewPatientStore, useNewPatientStore } from "./store";
import { emailFormatter, personNameFormatter } from "@/ui/input-formatters/identity-formatters";
import { digitsOnlyFormatter } from "@/ui/input-formatters";
import { addressFormatter, locationFormatter } from "@/core/validation/string";
import { FieldError } from "@/ui/components/field";

export default function NewPatientPage() {
    const storeRef = useRef<NewPatientStore | null>(null);
    const sessionStore = useSessionStore();
    const { t } = useTranslation([patientMgmtNamespace, commonNamespace]);
    const navigate = useNavigate();

    if (!storeRef.current) {
        storeRef.current = new NewPatientStore({
            navigate,
            sessionStore,
            t,
        });
    }
    const store = storeRef.current;

    useEffect(() => {
        if (store.initDataState.isInit) {
            store.loadInitData();
        }
    }, []);

    const handleSave = async () => {
        await store.createPatient();
    };

    return (
        <NewPatientContext.Provider value={storeRef.current}>
            <AdminFixedMain>

                {/* Header */}
                <Observer>
                    {() => (
                        <AdminPageHeaderBar>
                            <AdminTitleGroup>
                                <AdminPageCrumb
                                    title={t("all_patients_page_title")}
                                    icon={Users}
                                    to={adminPatientsListRoute}
                                    variant="inactive"
                                />
                                <AdminPageCrumbSeparator />
                                <AdminPageCrumb title={t("new_patient_page_title")} icon={Users} />
                            </AdminTitleGroup>

                            <AdminActionsGroup>
                                <Observer>
                                    {() => (<Button
                                        type="button"
                                        loading={store.saveState.isLoading}
                                        onClick={handleSave}
                                        disabled={store.saveState.isLoading}
                                    >
                                        {store.saveState.isLoading
                                            ? t("action_save_in_progress", { ns: commonNamespace })
                                            : t("action_save_changes", { ns: commonNamespace })}
                                    </Button>
                                    )}
                                </Observer>
                            </AdminActionsGroup>
                        </AdminPageHeaderBar>
                    )}
                </Observer>


                {/* Main Container */}
                <AdminScrollableContainer>
                    <UnsavedChangesGuard hasUnsavedChanges={() => store.hasUnsavedChanges}>
                        <form autoComplete="off" className="h-full">
                            <div className={cn("space-y-5 p-5")}>
                                <BasicInformationView />
                                <AddressInformationView />
                                <EmergencyContactView />
                            </div>
                        </form>
                    </UnsavedChangesGuard>
                </AdminScrollableContainer>

            </AdminFixedMain>
        </NewPatientContext.Provider>
    );
}


function BasicInformationView() {
    const store = useNewPatientStore();
    return (
        <DetailPanelCard>
            <DetailPanelHeader>
                <DetailPanelTitle>{store.t("upsert_section_basic_info")}</DetailPanelTitle>
            </DetailPanelHeader>
            <DetailPanelContent className="p-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
                <TextFormField
                    id="input-hospital-no"
                    label={store.t("field_hospital_number_label")}
                    placeholder={store.t("field_hospital_number_placeholder")}
                    field={store.hospitalNo}
                    tooltip={store.t("field_hospital_number_tooltip")}
                    inputFormatters={[
                        hospitalNumberFormatter(),
                    ]}
                    className="lg:col-span-4"
                />
                <TextFormField
                    id="input-name"
                    label={store.t("field_patient_name_label")}
                    placeholder={store.t("field_patient_name_placeholder")}
                    field={store.name}
                    required
                    inputFormatters={[
                        personNameFormatter()
                    ]}
                    className="lg:col-span-4"
                />
                <Observer>
                    {() => (<DateFormField
                        id="input-dob"
                        label={store.t("field_dob_label")}
                        placeholder={store.t("field_dob_placeholder")}
                        field={store.dob}
                        required
                        className="lg:col-span-4"
                        description={store.dob.value && store.t("field_dob_description", { age: calculateAge(store.dob.value) })}
                    />)}
                </Observer>
                <PhoneFormField
                    id="input-phone"
                    label={store.t("field_phone_label")}
                    placeholder={store.t("field_phone_placeholder")}
                    field={store.phone}
                    required
                    className="lg:col-span-4"
                />
                <PhoneFormField
                    id="input-whatsapp-number"
                    label={store.t("field_whatsapp_label")}
                    placeholder={store.t("field_whatsapp_placeholder")}
                    field={store.whatsappNumber}
                    className="lg:col-span-4"
                    tooltip={store.t("field_whatsapp_tooltip")}
                />
                <TextFormField
                    id="input-email"
                    label={store.t("field_email_label")}
                    placeholder={store.t("field_email_placeholder")}
                    field={store.email}
                    inputFormatters={[
                        emailFormatter(),
                    ]}
                    className="lg:col-span-4"
                />
            </DetailPanelContent>
        </DetailPanelCard>
    );
}

function AddressInformationView() {
    const store = useNewPatientStore();
    return (
        <DetailPanelCard>
            <DetailPanelHeader>
                <DetailPanelTitle>{store.t("upsert_section_address")}</DetailPanelTitle>
            </DetailPanelHeader>
            <DetailPanelContent className="p-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
                <TextFormField
                    id="input-address-line1"
                    label={store.t("field_address_line1_label")}
                    placeholder={store.t("field_address_line1_placeholder")}
                    field={store.addressLine1}
                    required
                    inputFormatters={[
                        addressFormatter()
                    ]}
                    className="lg:col-span-12"
                />
                <TextFormField
                    id="input-address-line2"
                    label={store.t("field_address_line2_label")}
                    placeholder={store.t("field_address_line2_placeholder")}
                    field={store.addressLine2}
                    inputFormatters={[
                        addressFormatter()
                    ]}
                    className="lg:col-span-12"
                />
                <TextFormField
                    id="input-city"
                    label={store.t("field_city_label")}
                    placeholder={store.t("field_city_placeholder")}
                    field={store.city}
                    inputFormatters={[
                        locationFormatter()
                    ]}
                    required
                    className="lg:col-span-3"
                />
                <TextFormField
                    id="input-state"
                    label={store.t("field_state_label")}
                    placeholder={store.t("field_state_placeholder")}
                    field={store.state}
                    inputFormatters={[
                        locationFormatter()
                    ]}
                    required
                    className="lg:col-span-3"
                />
                <TextFormField
                    id="input-country"
                    label={store.t("field_country_label")}
                    placeholder={store.t("field_country_placeholder")}
                    field={store.country}
                    inputFormatters={[
                        locationFormatter()
                    ]}
                    required
                    className="lg:col-span-3"
                />
                <TextFormField
                    id="input-pincode"
                    label={store.t("field_pincode_label")}
                    placeholder={store.t("field_pincode_placeholder")}
                    field={store.pincode}
                    inputFormatters={[
                        digitsOnlyFormatter()
                    ]}
                    required
                    className="lg:col-span-3"
                />
            </DetailPanelContent>
        </DetailPanelCard>
    );
}

function EmergencyContactView() {
    const store = useNewPatientStore();
    return (
        <DetailPanelCard>
            <DetailPanelHeader>
                <DetailPanelTitle>{store.t("upsert_section_emergency_contact")}</DetailPanelTitle>
            </DetailPanelHeader>
            <DetailPanelContent className="p-4">
                <Observer>
                    {() => {
                        if (!store.emergencyContactGroupError) {
                            return null;
                        }
                        return (<FieldError className="mb-2" errors={[{ message: store.emergencyContactGroupError }]} />);
                    }}
                </Observer>
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <TextFormField
                        id="input-emergency-contact-name"
                        label={store.t("field_emergency_contact_name_label")}
                        placeholder={store.t("field_emergency_contact_name_placeholder")}
                        field={store.emergencyContactName}
                        inputFormatters={[
                            personNameFormatter()
                        ]}
                        className="lg:col-span-4"
                    />
                    <TextFormField
                        id="input-emergency-contact-relationship"
                        label={store.t("field_emergency_contact_relation_label")}
                        placeholder={store.t("field_emergency_contact_relation_placeholder")}
                        field={store.emergencyContactRelationship}
                        inputFormatters={[
                            personNameFormatter()
                        ]}
                        className="lg:col-span-4"
                    />
                    <PhoneFormField
                        id="input-emergency-contact-phone"
                        label={store.t("field_emergency_contact_phone_label")}
                        placeholder={store.t("field_emergency_contact_phone_placeholder")}
                        field={store.emergencyContactPhone}
                        className="lg:col-span-4"
                    />
                </div>
            </DetailPanelContent>
        </DetailPanelCard>
    );
}
