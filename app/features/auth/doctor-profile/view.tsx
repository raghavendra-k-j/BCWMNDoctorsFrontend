import { authNamespace } from "@/i18n/namespaces";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { Observer } from "mobx-react-lite";
import { DoctorCertificateView, DoctorProfilePictureView, DoctorSignatureView } from "./media-view";
import { useDoctorProfileStore } from "./context";
import { Button } from "@/ui/components/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/components/card";

export function DoctorProfileForm() {
    const store = useDoctorProfileStore();
    const { t } = store;

    return (
        <Observer>
            {() => (
                <Card className="w-full max-w-2xl mx-auto shadow-sm border-0 bg-transparent">
                     <CardHeader className="text-center px-0">
                        <CardTitle className="text-2xl font-bold">{t("doctorProfile.title", { ns: authNamespace })}</CardTitle>
                        <CardDescription>{t("doctorProfile.description", { ns: authNamespace })}</CardDescription>
                    </CardHeader>
                    <CardContent className="px-0 space-y-8">
                        
                        {/* Profile Picture Section */}
                        <div className="flex justify-center">
                            <DoctorProfilePictureView />
                        </div>

                        {/* Professional Details Section */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <TextFormField
                                id="qualification"
                                label={t("doctorProfile.fields.qualification.label", { ns: authNamespace })}
                                placeholder={t("doctorProfile.fields.qualification.placeholder", { ns: authNamespace })}
                                value={store.qualification}
                                onChange={(v) => store.setQualification(v)}
                                required
                            />
                            
                            <TextFormField
                                id="speciality"
                                label={t("doctorProfile.fields.speciality.label", { ns: authNamespace })}
                                placeholder={t("doctorProfile.fields.speciality.placeholder", { ns: authNamespace })}
                                value={store.speciality}
                                onChange={(v) => store.setSpeciality(v)}
                                required
                            />

                            <TextFormField
                                id="registrationNumber"
                                label={t("doctorProfile.fields.registrationNumber.label", { ns: authNamespace })}
                                placeholder={t("doctorProfile.fields.registrationNumber.placeholder", { ns: authNamespace })}
                                value={store.registrationNumber}
                                onChange={(v) => store.setRegistrationNumber(v)}
                                required
                                className="md:col-span-2"
                            />

                            <DateFormField
                                id="careerStart"
                                label={t("doctorProfile.fields.careerStart.label", { ns: authNamespace })}
                                placeholder={t("doctorProfile.fields.careerStart.placeholder", { ns: authNamespace })}
                                value={store.careerStartDate}
                                onChange={(v) => store.setCareerStartDate(v)}
                                required
                            />
                            
                            <TextFormField
                                id="experience"
                                label={t("doctorProfile.fields.experience.label", { ns: authNamespace })}
                                value={store.experienceYears !== null ? `${store.experienceYears} Years` : ''}
                                readOnly
                                disabled
                                placeholder=""
                            />
                        </div>

                        {/* Documents Section */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-semibold text-gray-900 border-b pb-2">Documents</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <DoctorCertificateView />
                                <DoctorSignatureView />
                            </div>
                        </div>

                        <div className="pt-4">
                            <Button 
                                className="w-full" 
                                size="lg" 
                                onClick={() => store.saveProfile()}
                                disabled={store.saveState.isLoading}
                            >
                                {store.saveState.isLoading ? t("doctorProfile.actions.saving", { ns: authNamespace }) : t("doctorProfile.actions.save", { ns: authNamespace })}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}
        </Observer>
    );
}
