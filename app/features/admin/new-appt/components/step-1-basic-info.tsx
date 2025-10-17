import { Badge } from "@/ui/components/badge";
import { Checkbox } from "@/ui/components/checkbox";
import { Combobox } from "@/ui/components/combobox";
import { Field } from "@/ui/components/field";
import { Label } from "@/ui/components/label";
import { Separator } from "@/ui/components/separator";
import { Textarea } from "@/ui/components/textarea";
import { X } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useAdminNewAppointmentStore } from "../context";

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

export function Step1BasicInfo() {
    return (
        <div className="px-6 py-6 space-y-5">
            <AppointmentSummary />
            <ConsultationType />
            <Symptoms />
            <ReasonForVisit />
            <NotificationPreferences />
        </div>
    );
}

function AppointmentSummary() {
    const store = useAdminNewAppointmentStore();
    
    return (
        <Observer>
            {() => store.selectedDoctor && store.selectedSlot ? (
                <div className="py-5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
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
                        <Badge variant="secondary" className="text-[13px]">
                            {store.selectedDoctor.specialty}
                        </Badge>
                    </div>
                    <Separator className="mt-5" />
                </div>
            ) : null}
        </Observer>
    );
}

function ConsultationType() {
    const store = useAdminNewAppointmentStore();
    
    const consultationOptions = [
        { value: "gynae", label: "Gynaecology", description: "General gynecological consultation" },
        { value: "obstetrics", label: "Obstetrics", description: "Pregnancy-related care" },
    ];

    return (
        <div className="py-5">
            <div className="mb-4">
                <h3 className="text-sm font-semibold text-strong">Consultation Type</h3>
                <p className="text-xs text-secondary mt-1">Select the type of consultation required</p>
            </div>
            <Observer>
                {() => (
                    <div className="space-y-2">
                        {consultationOptions.map((option) => (
                            <div
                                key={option.value}
                                className="flex items-center space-x-3 p-3 rounded-lg hover:bg-surface-subtle cursor-pointer transition-colors"
                                onClick={() => store.setConsultationType(option.value)}
                            >
                                <input
                                    type="radio"
                                    name="consultation"
                                    value={option.value}
                                    checked={store.consultationType === option.value}
                                    onChange={() => store.setConsultationType(option.value)}
                                    className="w-4 h-4"
                                />
                                <label className="flex-1 cursor-pointer">
                                    <div className="font-medium text-[13px] text-strong">{option.label}</div>
                                    <div className="text-[12px] text-secondary">{option.description}</div>
                                </label>
                            </div>
                        ))}
                    </div>
                )}
            </Observer>
            <Separator className="mt-5" />
        </div>
    );
}

function Symptoms() {
    const store = useAdminNewAppointmentStore();

    return (
        <div className="py-5">
            <div className="mb-4">
                <h3 className="text-sm font-semibold text-strong">Symptoms</h3>
                <p className="text-xs text-secondary mt-1">Select the symptoms the patient is experiencing (optional)</p>
            </div>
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
                        <div className="flex flex-wrap gap-2">
                            {store.symptoms.map((symptomValue) => {
                                const symptom = symptomOptions.find(opt => opt.value === symptomValue);
                                return symptom ? (
                                    <Badge key={symptomValue} variant="secondary" className="text-[12px] px-2 py-1">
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
            <Separator className="mt-5" />
        </div>
    );
}

function ReasonForVisit() {
    const store = useAdminNewAppointmentStore();

    return (
        <div className="py-5">
            <div className="mb-4">
                <h3 className="text-sm font-semibold text-strong">Reason for Visit</h3>
                <p className="text-xs text-secondary mt-1">Provide additional details about the visit (optional)</p>
            </div>
            <Field>
                <Textarea
                    id="reason"
                    placeholder="Describe the reason for consultation, any specific concerns, or additional information..."
                    rows={3}
                    className="resize-none text-[13px]"
                />
            </Field>
            <Separator className="mt-5" />
        </div>
    );
}

function NotificationPreferences() {
    const store = useAdminNewAppointmentStore();
    
    const notificationOptions = [
        {
            id: "email-notification",
            key: "email",
            label: "Email Notifications",
            description: "Send appointment details and reminders via email",
        },
        {
            id: "sms-notification",
            key: "sms" as const,
            label: "SMS Notifications",
            description: "Send appointment reminders via text message",
        },
    ];

    return (
        <div className="py-5">
            <div className="mb-4">
                <h3 className="text-sm font-semibold text-strong">Notification Preferences</h3>
                <p className="text-xs text-secondary mt-1">How should the patient be notified about this appointment?</p>
            </div>
            <div className="space-y-3">
                <Observer>
                    {() => (
                        <>
                            {notificationOptions.map((option) => (
                                <div key={option.id} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-surface-subtle transition-colors">
                                    <Checkbox
                                        id={option.id}
                                        checked={store.notifications[option.key as keyof typeof store.notifications]}
                                        onCheckedChange={(checked) => store.setNotification(option.key as any, checked as boolean)}
                                    />
                                    <Label htmlFor={option.id} className="flex-1 cursor-pointer">
                                        <div className="font-medium text-[13px] text-strong">{option.label}</div>
                                        <div className="text-[12px] text-secondary">{option.description}</div>
                                    </Label>
                                </div>
                            ))}
                        </>
                    )}
                </Observer>
            </div>
        </div>
    );
}
