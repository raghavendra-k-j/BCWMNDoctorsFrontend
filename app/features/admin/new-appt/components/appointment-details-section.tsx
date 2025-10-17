import { Observer } from "mobx-react-lite";
import { useAdminNewAppointmentStore } from "../context";
import { SectionCard } from "./section-card";
import { Label } from "@/ui/components/label";
import { RadioGroup, RadioGroupItem } from "@/ui/components/radio";
import { Combobox } from "@/ui/components/combobox";
import { Checkbox } from "@/ui/components/checkbox";
import { Textarea } from "@/ui/components/textarea";
import { Badge } from "@/ui/components/badge";
import { Field } from "@/ui/components/field";
import { X } from "lucide-react";

const symptomOptions = [
    { value: "fever", label: "Fever" },
    { value: "headache", label: "Headache" },
    { value: "cough", label: "Cough" },
    { value: "fatigue", label: "Fatigue" },
    { value: "nausea", label: "Nausea" },
    { value: "dizziness", label: "Dizziness" },
    { value: "chest-pain", label: "Chest Pain" },
    { value: "abdominal-pain", label: "Abdominal Pain" },
    { value: "back-pain", label: "Back Pain" },
    { value: "joint-pain", label: "Joint Pain" },
    { value: "shortness-of-breath", label: "Shortness of Breath" },
    { value: "palpitations", label: "Palpitations" },
    { value: "swelling", label: "Swelling" },
    { value: "rash", label: "Rash" },
    { value: "itching", label: "Itching" },
    { value: "vomiting", label: "Vomiting" },
    { value: "diarrhea", label: "Diarrhea" },
    { value: "constipation", label: "Constipation" },
    { value: "weight-loss", label: "Weight Loss" },
    { value: "weight-gain", label: "Weight Gain" },
    { value: "insomnia", label: "Insomnia" },
    { value: "anxiety", label: "Anxiety" },
    { value: "depression", label: "Depression" },
    { value: "menstrual-pain", label: "Menstrual Pain" },
    { value: "irregular-periods", label: "Irregular Periods" },
];

export function AppointmentDetailsSection() {
    const store = useAdminNewAppointmentStore();

    return (
        <>
            {/* Selected Doctor & Time Summary */}
            <Observer>
                {() => store.selectedDoctor && store.selectedSlot ? (
                    <SectionCard>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                                    <span className="text-[13px] font-semibold text-primary">
                                        {store.selectedDoctor.name.split(' ').map(n => n[0]).join('')}
                                    </span>
                                </div>
                                <div>
                                    <p className="text-[11px] text-secondary">Appointment with</p>
                                    <p className="text-[15px] font-semibold text-strong">{store.selectedDoctor.name}</p>
                                    <p className="text-[13px] text-secondary">{store.selectedSlot.time}</p>
                                </div>
                            </div>
                            <Badge variant="secondary" className="text-[13px] flex-shrink-0">
                                {store.selectedDoctor.specialty}
                            </Badge>
                        </div>
                    </SectionCard>
                ) : (
                    <SectionCard>
                        <div className="text-center py-4">
                            <p className="text-[13px] text-secondary">
                                Select a time slot to see appointment details
                            </p>
                        </div>
                    </SectionCard>
                )}
            </Observer>

            {/* Consultation Type */}
            <SectionCard
                title="Consultation Type"
                description="Select the type of consultation required"
            >
                <Observer>
                    {() => (
                        <RadioGroup
                            value={store.consultationType}
                            onValueChange={(value) => store.setConsultationType(value)}
                            className="grid grid-cols-1 gap-3"
                        >
                            <div className="flex items-center space-x-2.5 p-3 border border-default rounded-lg hover:bg-background cursor-pointer transition-colors">
                                <RadioGroupItem value="gynae" id="gynae" />
                                <Label htmlFor="gynae" className="flex-1 cursor-pointer">
                                    <div className="font-medium text-[13px] text-strong">Gynaecology</div>
                                    <div className="text-[12px] text-secondary">General gynecological consultation</div>
                                </Label>
                            </div>
                            <div className="flex items-center space-x-2.5 p-3 border border-default rounded-lg hover:bg-background cursor-pointer transition-colors">
                                <RadioGroupItem value="obstetrics" id="obstetrics" />
                                <Label htmlFor="obstetrics" className="flex-1 cursor-pointer">
                                    <div className="font-medium text-[13px] text-strong">Obstetrics</div>
                                    <div className="text-[12px] text-secondary">Pregnancy-related care</div>
                                </Label>
                            </div>
                        </RadioGroup>
                    )}
                </Observer>
            </SectionCard>

            {/* Symptoms */}
            <SectionCard
                title="Symptoms"
                description="Select the symptoms the patient is experiencing (optional)"
            >
                <div className="space-y-3">
                    <Observer>
                        {() => (
                            <Combobox
                                options={symptomOptions}
                                value={store.symptoms}
                                onValueChange={(value) => store.setSymptoms(Array.isArray(value) ? value : [])}
                                placeholder="Select symptoms..."
                                searchPlaceholder="Search symptoms..."
                                emptyMessage="No symptoms found."
                                multiple={true}
                                width="w-full"
                            />
                        )}
                    </Observer>

                    <Observer>
                        {() => store.symptoms.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5">
                                {store.symptoms.map((symptomValue) => {
                                    const symptom = symptomOptions.find(opt => opt.value === symptomValue);
                                    return symptom ? (
                                        <Badge key={symptomValue} variant="secondary" className="text-[12px] px-2 py-0.5">
                                            {symptom.label}
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const newSymptoms = store.symptoms.filter(s => s !== symptomValue);
                                                    store.setSymptoms(newSymptoms);
                                                }}
                                                className="ml-1.5 hover:text-destructive"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </Badge>
                                    ) : null;
                                })}
                            </div>
                        ) : null}
                    </Observer>
                </div>
            </SectionCard>

            {/* Reason for Visit */}
            <SectionCard
                title="Reason for Visit"
                description="Provide additional details about the visit (optional)"
            >
                <Field>
                    <Textarea
                        id="reason"
                        placeholder="Describe the reason for consultation, any specific concerns, or additional information..."
                        rows={3}
                        className="resize-none text-[13px]"
                    />
                </Field>
            </SectionCard>

            {/* Notifications */}
            <SectionCard
                title="Notification Preferences"
                description="How should the patient be notified about this appointment?"
            >
                <div className="space-y-2.5">
                    <Observer>
                        {() => (
                            <div className="flex items-center space-x-2.5 p-2.5 border border-default rounded-lg">
                                <Checkbox
                                    id="email-notification"
                                    checked={store.notifications.email}
                                    onCheckedChange={(checked) => store.setNotification('email', checked as boolean)}
                                />
                                <Label htmlFor="email-notification" className="flex-1 cursor-pointer">
                                    <div className="font-medium text-[13px] text-strong">Email Notifications</div>
                                    <div className="text-[12px] text-secondary">Send appointment details and reminders via email</div>
                                </Label>
                            </div>
                        )}
                    </Observer>
                    <Observer>
                        {() => (
                            <div className="flex items-center space-x-2.5 p-2.5 border border-default rounded-lg">
                                <Checkbox
                                    id="sms-notification"
                                    checked={store.notifications.sms}
                                    onCheckedChange={(checked) => store.setNotification('sms', checked as boolean)}
                                />
                                <Label htmlFor="sms-notification" className="flex-1 cursor-pointer">
                                    <div className="font-medium text-[13px] text-strong">SMS Notifications</div>
                                    <div className="text-[12px] text-secondary">Send appointment reminders via text message</div>
                                </Label>
                            </div>
                        )}
                    </Observer>
                </div>
            </SectionCard>
        </>
    );
}
