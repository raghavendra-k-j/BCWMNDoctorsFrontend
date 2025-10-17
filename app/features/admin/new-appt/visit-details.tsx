import { Textarea } from "@/ui/components/textarea";
import { useAdminNewAppointmentStore } from "./context";
import { Field } from "@/ui/components/field";
import { Label } from "@/ui/components/label";
import { Button } from "@/ui/components/button";
import { Observer } from "mobx-react-lite";
import { RadioGroup, RadioGroupItem } from "@/ui/components/radio";
import { Combobox } from "@/ui/components/combobox";
import { Checkbox } from "@/ui/components/checkbox";
import { Badge } from "@/ui/components/badge";

export function VisitDetails() {
    const store = useAdminNewAppointmentStore();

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

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Appointment Details</h3>

            {/* Consultation Type */}
            <div>
                <Label className="text-sm font-medium text-gray-700 mb-3 block">
                    Consultation Type <span className="text-red-500">*</span>
                </Label>
                <Observer>
                    {() => (
                        <RadioGroup
                            value={store.consultationType}
                            onValueChange={(value) => store.setConsultationType(value)}
                            className="flex flex-row gap-6"
                        >
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="gynae" id="gynae" />
                                <Label htmlFor="gynae" className="text-sm font-normal cursor-pointer">
                                    Gynaecology
                                </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                                <RadioGroupItem value="obstetrics" id="obstetrics" />
                                <Label htmlFor="obstetrics" className="text-sm font-normal cursor-pointer">
                                    Obstetrics
                                </Label>
                            </div>
                        </RadioGroup>
                    )}
                </Observer>
            </div>

            {/* Symptoms */}
            <div>
                <Label className="text-sm font-medium text-gray-700 mb-3 block">
                    Symptoms
                </Label>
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
                        <div className="flex flex-wrap gap-2 mt-2">
                            {store.symptoms.map((symptomValue) => {
                                const symptom = symptomOptions.find(opt => opt.value === symptomValue);
                                return symptom ? (
                                    <Badge key={symptomValue} variant="secondary" className="text-xs">
                                        {symptom.label}
                                        <button
                                            onClick={() => {
                                                const newSymptoms = store.symptoms.filter(s => s !== symptomValue);
                                                store.setSymptoms(newSymptoms);
                                            }}
                                            className="ml-1 hover:text-red-600"
                                        >
                                            ×
                                        </button>
                                    </Badge>
                                ) : null;
                            })}
                        </div>
                    ) : null}
                </Observer>
            </div>

            {/* Notifications */}
            <div>
                <Label className="text-sm font-medium text-gray-700 mb-3 block">
                    Notifications
                </Label>
                <div className="space-y-3">
                    <Observer>
                        {() => (
                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="email-notification"
                                    checked={store.notifications.email}
                                    onCheckedChange={(checked) => store.setNotification('email', checked as boolean)}
                                />
                                <Label htmlFor="email-notification" className="text-sm font-normal cursor-pointer">
                                    Email notifications
                                </Label>
                            </div>
                        )}
                    </Observer>
                    <Observer>
                        {() => (
                            <div className="flex items-center space-x-2">
                                <Checkbox
                                    id="sms-notification"
                                    checked={store.notifications.sms}
                                    onCheckedChange={(checked) => store.setNotification('sms', checked as boolean)}
                                />
                                <Label htmlFor="sms-notification" className="text-sm font-normal cursor-pointer">
                                    SMS notifications
                                </Label>
                            </div>
                        )}
                    </Observer>
                </div>
            </div>

            <div>
                <Field>
                    <Label htmlFor="reason">Reason for Visit</Label>
                    <Textarea
                        id="reason"
                        placeholder="Describe the reason for consultation"
                        rows={3}
                    />
                </Field>
            </div>
        </div>
    );
}