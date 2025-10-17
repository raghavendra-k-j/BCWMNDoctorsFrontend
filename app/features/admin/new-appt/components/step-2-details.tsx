import { Observer } from "mobx-react-lite";
import { useAdminNewAppointmentStore } from "../context";
import { Label } from "@/ui/components/label";
import { RadioGroup, RadioGroupItem } from "@/ui/components/radio";
import { Combobox } from "@/ui/components/combobox";
import { Checkbox } from "@/ui/components/checkbox";
import { Textarea } from "@/ui/components/textarea";
import { Badge } from "@/ui/components/badge";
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

export function Step2Details() {
    const store = useAdminNewAppointmentStore();

    return (
        <div className="p-6 bg-surface border border-default rounded-lg">
            <div className="space-y-6">
                {/* Header */}
                <div className="pb-4 border-b border-default">
                    <h3 className="text-base font-semibold text-strong">Appointment Details</h3>
                    <p className="text-sm text-secondary mt-1">Provide consultation details and patient symptoms</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Left Column */}
                    <div className="space-y-5">
                        {/* Consultation Type */}
                        <div>
                            <label className="block text-sm font-medium text-default mb-3">
                                Consultation Type <span className="text-destructive">*</span>
                            </label>
                            <Observer>
                                {() => (
                                    <RadioGroup
                                        value={store.consultationType}
                                        onValueChange={(value) => store.setConsultationType(value)}
                                        className="space-y-3"
                                    >
                                        <div className="flex items-center space-x-3 p-4 border border-default rounded-lg hover:bg-background cursor-pointer transition-colors">
                                            <RadioGroupItem value="gynae" id="gynae" />
                                            <Label htmlFor="gynae" className="flex-1 cursor-pointer">
                                                <div className="font-medium text-sm text-strong">Gynaecology</div>
                                                <div className="text-sm text-secondary mt-0.5">General gynecological consultation</div>
                                            </Label>
                                        </div>
                                        <div className="flex items-center space-x-3 p-4 border border-default rounded-lg hover:bg-background cursor-pointer transition-colors">
                                            <RadioGroupItem value="obstetrics" id="obstetrics" />
                                            <Label htmlFor="obstetrics" className="flex-1 cursor-pointer">
                                                <div className="font-medium text-sm text-strong">Obstetrics</div>
                                                <div className="text-sm text-secondary mt-0.5">Pregnancy-related care</div>
                                            </Label>
                                        </div>
                                    </RadioGroup>
                                )}
                            </Observer>
                        </div>

                        {/* Symptoms */}
                        <div>
                            <label className="block text-sm font-medium text-default mb-3">
                                Symptoms <span className="text-secondary text-sm font-normal">(optional)</span>
                            </label>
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
                                    <div className="flex flex-wrap gap-2 mt-3">
                                        {store.symptoms.map((symptomValue) => {
                                            const symptom = symptomOptions.find(opt => opt.value === symptomValue);
                                            return symptom ? (
                                                <Badge key={symptomValue} variant="secondary" className="text-sm px-3 py-1">
                                                    {symptom.label}
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const newSymptoms = store.symptoms.filter(s => s !== symptomValue);
                                                            store.setSymptoms(newSymptoms);
                                                        }}
                                                        className="ml-2 hover:text-destructive"
                                                    >
                                                        <X className="w-3.5 h-3.5" />
                                                    </button>
                                                </Badge>
                                            ) : null;
                                        })}
                                    </div>
                                ) : null}
                            </Observer>
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-5">
                        {/* Reason for Visit */}
                        <div>
                            <label htmlFor="reason" className="block text-sm font-medium text-default mb-3">
                                Reason for Visit <span className="text-secondary text-sm font-normal">(optional)</span>
                            </label>
                            <Observer>
                                {() => (
                                    <Textarea
                                        id="reason"
                                        value={store.reasonForVisit}
                                        onChange={(e) => store.setReasonForVisit(e.target.value)}
                                        placeholder="Describe the reason for consultation, any specific concerns, or additional information..."
                                        rows={5}
                                        className="resize-none text-sm"
                                    />
                                )}
                            </Observer>
                        </div>

                        {/* Notification Preferences */}
                        <div>
                            <label className="block text-sm font-medium text-default mb-3">
                                Notification Preferences
                            </label>
                            <div className="space-y-3">
                                <Observer>
                                    {() => (
                                        <div className="flex items-center space-x-3 p-3 border border-default rounded-lg hover:bg-background cursor-pointer transition-colors">
                                            <Checkbox
                                                id="email-notification"
                                                checked={store.notifications.email}
                                                onCheckedChange={(checked) => store.setNotification('email', checked as boolean)}
                                            />
                                            <Label htmlFor="email-notification" className="flex-1 cursor-pointer">
                                                <div className="font-medium text-sm text-strong">Email Notifications</div>
                                                <div className="text-sm text-secondary mt-0.5">Send details via email</div>
                                            </Label>
                                        </div>
                                    )}
                                </Observer>
                                <Observer>
                                    {() => (
                                        <div className="flex items-center space-x-3 p-3 border border-default rounded-lg hover:bg-background cursor-pointer transition-colors">
                                            <Checkbox
                                                id="sms-notification"
                                                checked={store.notifications.sms}
                                                onCheckedChange={(checked) => store.setNotification('sms', checked as boolean)}
                                            />
                                            <Label htmlFor="sms-notification" className="flex-1 cursor-pointer">
                                                <div className="font-medium text-sm text-strong">SMS Notifications</div>
                                                <div className="text-sm text-secondary mt-0.5">Send reminders via SMS</div>
                                            </Label>
                                        </div>
                                    )}
                                </Observer>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
