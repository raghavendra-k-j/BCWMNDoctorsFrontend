import React from "react";
import { Observer } from "mobx-react-lite";
import { useConsultationFormStore } from "../context";
import { FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { Label } from "@/ui/components/label";
import { Input } from "@/ui/components/input";
import { cn } from "@/ui/utils/cn";
import { DetailPanelCard } from "@/features/shared/components/card/detail-panel-card";

export default function FollowUpSection() {
    return (
        <DetailPanelCard>
            <FollowUpSectionContent />
        </DetailPanelCard>
    )
}

function FollowUpSectionContent() {
    const store = useConsultationFormStore();

    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>Follow-Up</FormSectionTitle>
            </FormSectionHeader>

            <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
                <Observer>
                    {() => (
                        <>
                            {/* Radio Button Group */}
                            <div className="lg:col-span-4">
                                <Label className="text-sm font-medium text-gray-700 mb-2 block">
                                    Follow-up Type
                                </Label>
                                <div className="space-y-2 mt-2">
                                    <div
                                        className={cn(
                                            "flex items-center p-2 rounded-md cursor-pointer transition-colors",
                                            "hover:bg-gray-50",
                                            store.nextAppointment.followUpType.value === "weeks" && "bg-blue-50 border border-blue-200"
                                        )}
                                        onClick={() => store.nextAppointment.followUpType.set("weeks")}
                                    >
                                        <Input
                                            type="radio"
                                            id="follow-up-weeks"
                                            name="followUpType"
                                            value="weeks"
                                            checked={store.nextAppointment.followUpType.value === "weeks"}
                                            onChange={(e) => store.nextAppointment.followUpType.set(e.target.value)}
                                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                                        />
                                        <Label
                                            htmlFor="follow-up-weeks"
                                            className="ml-2 text-sm font-medium text-gray-700 cursor-pointer"
                                        >
                                            Weeks
                                        </Label>
                                    </div>

                                    <div
                                        className={cn(
                                            "flex items-center p-2 rounded-md cursor-pointer transition-colors",
                                            "hover:bg-gray-50",
                                            store.nextAppointment.followUpType.value === "days" && "bg-blue-50 border border-blue-200"
                                        )}
                                        onClick={() => store.nextAppointment.followUpType.set("days")}
                                    >
                                        <Input
                                            type="radio"
                                            id="follow-up-days"
                                            name="followUpType"
                                            value="days"
                                            checked={store.nextAppointment.followUpType.value === "days"}
                                            onChange={(e) => store.nextAppointment.followUpType.set(e.target.value)}
                                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                                        />
                                        <Label
                                            htmlFor="follow-up-days"
                                            className="ml-2 text-sm font-medium text-gray-700 cursor-pointer"
                                        >
                                            Days
                                        </Label>
                                    </div>

                                    <div
                                        className={cn(
                                            "flex items-center p-2 rounded-md cursor-pointer transition-colors",
                                            "hover:bg-gray-50",
                                            store.nextAppointment.followUpType.value === "date" && "bg-blue-50 border border-blue-200"
                                        )}
                                        onClick={() => store.nextAppointment.followUpType.set("date")}
                                    >
                                        <Input
                                            type="radio"
                                            id="follow-up-date"
                                            name="followUpType"
                                            value="date"
                                            checked={store.nextAppointment.followUpType.value === "date"}
                                            onChange={(e) => store.nextAppointment.followUpType.set(e.target.value)}
                                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                                        />
                                        <Label
                                            htmlFor="follow-up-date"
                                            className="ml-2 text-sm font-medium text-gray-700 cursor-pointer"
                                        >
                                            Date
                                        </Label>
                                    </div>

                                    <div
                                        className={cn(
                                            "flex items-center p-2 rounded-md cursor-pointer transition-colors",
                                            "hover:bg-gray-50",
                                            store.nextAppointment.followUpType.value === "no_followup" && "bg-blue-50 border border-blue-200"
                                        )}
                                        onClick={() => {
                                            store.nextAppointment.followUpType.set("no_followup");
                                            store.nextAppointment.followUpValue.set("");
                                            store.nextAppointment.followUpDate.set(null);
                                        }}
                                    >
                                        <Input
                                            type="radio"
                                            id="follow-up-none"
                                            name="followUpType"
                                            value="no_followup"
                                            checked={store.nextAppointment.followUpType.value === "no_followup"}
                                            onChange={(e) => {
                                                store.nextAppointment.followUpType.set(e.target.value);
                                                store.nextAppointment.followUpValue.set("");
                                                store.nextAppointment.followUpDate.set(null);
                                            }}
                                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                                        />
                                        <Label
                                            htmlFor="follow-up-none"
                                            className="ml-2 text-sm font-medium text-gray-700 cursor-pointer"
                                        >
                                            No Followup Required
                                        </Label>
                                    </div>
                                </div>
                            </div>

                            {/* Number Input (Weeks/Days) */}
                            {["days", "weeks"].includes(store.nextAppointment.followUpType.value) && (
                                <TextFormField
                                    id="input-follow-up-value"
                                    label={store.nextAppointment.followUpType.value === "days" ? "Number of Days" : "Number of Weeks"}
                                    placeholder="Enter number"
                                    field={store.nextAppointment.followUpValue}
                                    type="number"
                                    className="lg:col-span-4"
                                />
                            )}

                            {/* Date Picker */}
                            <DateFormField
                                id="input-follow-up-date"
                                label="Follow-up Date"
                                placeholder="Select follow-up date"
                                field={store.nextAppointment.followUpDate}
                                className="lg:col-span-4"
                                disabled={store.nextAppointment.followUpType.value !== "date"}
                            />
                        </>
                    )}
                </Observer>
            </FormSectionContent>
        </FormCardSection>
    );
}
