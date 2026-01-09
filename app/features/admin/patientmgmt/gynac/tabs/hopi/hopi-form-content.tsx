import React from "react";
import { Observer } from "mobx-react-lite";
import { usegyaneStore } from "../../addeditgynac/context";
import {
    FormCard,
    FormCardSection,
    FormSectionHeader,
    FormSectionTitle,
    FormSectionContent,
    FormSectionSeparator
} from "@/features/shared/components/card/form-card";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { RadioGroup } from "@/ui/components/radio/radio-group";
import { RadioField } from "@/ui/components/radio-field";
import { MultiSelectFormField } from "@/ui/components/custom-styling -colors-multi-select/multiselctfield";
import {
    YesNo,
    ConsultationMode,
    Contraception,
    MenstrualStatus,
    MenstrualPattern,
    MenstrualFlow,
    MicturitionStatus,
    BowelsStatus,
    RecentWeightChange,
    CervicalScreeningType,
    CervicalScreeningResult,
    PainDuration
} from "@/domain/common/models/gyanerecord";
import { LMPFormField } from "./lmp-field";
import { alphanumericFormatter, digitsOnlyFormatter } from "@/ui/input-formatters";
// Inner form component without scroll containers
export function HOPiFormContent() {
    const store = usegyaneStore();
    // Transcription logic moved to useGynacTranscription hook logic


    return (
        <FormCard>
            {/* Visit Details Section */}
            <FormCardSection>
                <FormSectionHeader>
                    <FormSectionTitle>Visit Details</FormSectionTitle>
                </FormSectionHeader>
                <FormSectionContent className="p-6">
                    <div className="flex flex-wrap gap-x-6 gap-y-4 items-start">

                        <TextFormField
                            id="input-visit-number"
                            label="VISIT NO"
                            required
                            className="flex-1 min-w-[200px] gap-1"
                            field={store.visitNumber}
                            disabled
                        />
                        <DateFormField
                            id="input-visit-date"
                            label="VISIT DATE"
                            required
                            className="flex-1 min-w-[200px] gap-1"
                            field={store.visitDate}
                            disabled
                        />

                        <TextFormField
                            id="input-visit-time"
                            label="VISIT TIME"
                            type="time"
                            required
                            className="flex-1 min-w-[200px] gap-1"
                            field={store.visitTime}
                            placeholder="HH:MM"
                            disabled
                        />

                        <SelectFormField
                            id="input-consultation-mode"
                            label="CONSULTATION MODE"
                            required
                            className="flex-1 min-w-[200px]"
                            field={store.consultationMode}
                            options={ConsultationMode.getValues()}
                            optionValue={(value: string) => value}
                            optionLabel={(value: string) => ConsultationMode.getLabel(value)}
                        />

                        <TextFormField
                            id="input-seen-by"
                            placeholder="Enter provider name"
                            className="flex-1 min-w-[200px]"
                            required
                            label="SEEN BY"
                            field={store.seenBy}
                        />
                    </div>
                </FormSectionContent>
            </FormCardSection>

            <FormSectionSeparator />

            {/* Present Complaint Section */}
            <FormCardSection>
                <FormSectionContent className="p-6">
                    <div className="grid grid-cols-12 gap-6">
                        <TextareaFormField
                            id="input-complaints"
                            className="col-span-12"
                            label="PRESENT COMPLAINT"
                            field={store.complaints}
                            placeholder="Enter complaints..."
                        />
                    </div>
                </FormSectionContent>
            </FormCardSection>
            {/* Cervical Cancer Screening Section */}
            <FormCardSection>
                <FormSectionHeader>
                    <FormSectionTitle>Cervical Cancer Screening</FormSectionTitle>
                </FormSectionHeader>
                <FormSectionContent className="p-6">
                    <Observer>{() => {
                        const isDone = store.cervicalScreeningDone.value === "yes";
                        const hasType = !!store.cervicalScreeningType.value;

                        return (
                            <div className="grid grid-cols-12 gap-6">
                                <SelectFormField
                                    id="input-cervical-screening-done"
                                    className="col-span-12 md:col-span-6 xl:col-span-3"
                                    label="SCREENING DONE"
                                    field={store.cervicalScreeningDone}
                                    options={YesNo.getValues()}
                                    optionValue={(value: string) => value}
                                    optionLabel={(value: string) => YesNo.getLabel(value)}
                                    placeholder="Select..."
                                />

                                {isDone && (
                                    <SelectFormField
                                        id="input-cervical-screening-type"
                                        className="col-span-12 md:col-span-6 xl:col-span-3"
                                        label="TYPE"
                                        required
                                        field={store.cervicalScreeningType}
                                        options={CervicalScreeningType.getValues()}
                                        optionValue={(value: string) => value}
                                        optionLabel={(value: string) => CervicalScreeningType.getLabel(value)}
                                        placeholder="Select type..."
                                    />
                                )}

                                {isDone && hasType && (
                                    <>
                                        <DateFormField
                                            id="input-cervical-screening-date"
                                            className="col-span-12 md:col-span-6 xl:col-span-3"
                                            label="LAST TEST DATE"
                                            required
                                            field={store.cervicalScreeningLastDate}
                                        />
                                        <SelectFormField
                                            id="input-cervical-screening-result"
                                            className="col-span-12 md:col-span-6 xl:col-span-3"
                                            label="RESULT"
                                            required
                                            field={store.cervicalScreeningResult}
                                            options={CervicalScreeningResult.getValues()}
                                            optionValue={(value: string) => value}
                                            optionLabel={(value: string) => CervicalScreeningResult.getLabel(value)}
                                            placeholder="Select result..."
                                        />
                                    </>
                                )}
                            </div>
                        );
                    }}</Observer>
                </FormSectionContent>
            </FormCardSection>
            <FormSectionSeparator />

            <FormCardSection>
                <FormSectionHeader>
                    <FormSectionTitle>Menstrual Details</FormSectionTitle>
                </FormSectionHeader>
                <FormSectionContent className="p-6">
                    <div className="grid grid-cols-12 gap-6">
                        <SelectFormField
                            id="input-menstrual-status"
                            className="col-span-12 md:col-span-6 xl:col-span-4"
                            label="MENSTRUAL STATUS"
                            field={store.menstrualStatus}
                            options={MenstrualStatus.getValues()}
                            optionValue={(value: string) => value}
                            optionLabel={(value: string) => MenstrualStatus.getLabel(value)}
                            placeholder="Select..."
                        />

                        <Observer>{() => {
                            const menstrualStatus = store.menstrualStatus.value;
                            const showLmp = menstrualStatus === "Reproductive";
                            const showMenopauseYear = menstrualStatus === "post Menarche";
                            const showParaAndContraception = menstrualStatus === "Reproductive" || menstrualStatus === "post Menarche";

                            // For Pre-Menarche or no selection, show nothing
                            if (!showParaAndContraception) {
                                return null;
                            }

                            return (
                                <>
                                    {showLmp && (
                                        <LMPFormField
                                            label="LMP"
                                            required
                                            field={store.lmp}
                                        />
                                    )}
                                    {showMenopauseYear && (
                                        <TextFormField
                                            id="input-menopause-year"
                                            className="col-span-12 md:col-span-6 xl:col-span-4"
                                            label="MENOPAUSE ATTAINED YEAR"
                                            required
                                            field={store.menopauseAttainedYear}
                                            placeholder="e.g. 2020"
                                        />
                                    )}

                                    <TextFormField
                                        id="input-para"
                                        inputFormatters={[alphanumericFormatter()]}
                                        className="col-span-12 md:col-span-6 xl:col-span-4"
                                        label="PARA"
                                        required
                                        field={store.para}
                                        placeholder="e.g. 2"
                                    />

                                    <SelectFormField
                                        id="input-contraception"
                                        className="col-span-12 md:col-span-6 xl:col-span-4"
                                        label="CONTRACEPTION"
                                        required
                                        field={store.contraception}
                                        options={Contraception.getValues()}
                                        optionValue={(value: string) => value}
                                        optionLabel={(value: string) => Contraception.getLabel(value)}
                                        placeholder="Select..."
                                    />
                                </>
                            );
                        }}</Observer>

                        <Observer>{() => {
                            // Show menstrual pattern fields only for Reproductive and post Menarche
                            // Hide when Pre-Menarche or nothing is selected
                            const menstrualStatus = store.menstrualStatus.value;
                            const showMenstrualDetails = menstrualStatus === "Reproductive" || menstrualStatus === "post Menarche";

                            if (!showMenstrualDetails) {
                                return null;
                            }

                            return (
                                <>
                                    <SelectFormField
                                        id="input-menstrual-pattern"
                                        className="col-span-12 md:col-span-6 xl:col-span-4"
                                        label="MENSTRUAL PATTERN"
                                        required
                                        field={store.menstrualPattern}
                                        options={MenstrualPattern.getValues()}
                                        optionValue={(value: string) => value}
                                        optionLabel={(value: string) => MenstrualPattern.getLabel(value)}
                                        placeholder="Select pattern..."
                                    />
                                    <TextFormField
                                        id="input-menarche-age"
                                        className="col-span-12 md:col-span-6 xl:col-span-4"
                                        label="MENARCHE (AGE)"
                                        required
                                        field={store.menarcheAge}
                                        placeholder="e.g. 13"
                                        inputFormatters={[digitsOnlyFormatter()]}
                                    />
                                    <SelectFormField
                                        id="input-flow"
                                        className="col-span-12 md:col-span-6 xl:col-span-4"
                                        label="FLOW"
                                        required
                                        field={store.flow}
                                        options={MenstrualFlow.getValues()}
                                        optionValue={(value: string) => value}
                                        optionLabel={(value: string) => MenstrualFlow.getLabel(value)}
                                        placeholder="Select..."
                                    />
                                    <TextFormField
                                        id="input-cycle-length"
                                        className="col-span-12 md:col-span-6 xl:col-span-4"
                                        label="CYCLE LENGTH (DAYS)"
                                        required
                                        inputFormatters={[digitsOnlyFormatter()]}
                                        field={store.cycleLength}
                                        placeholder="Days between cycles"
                                    />
                                    <TextFormField
                                        id="input-bleeding-duration"
                                        className="col-span-12 md:col-span-6 xl:col-span-4"
                                        label="BLEEDING DURATION (DAYS)"
                                        required
                                        inputFormatters={[digitsOnlyFormatter()]}
                                        field={store.bleedingDuration}
                                        placeholder="Days of bleeding"
                                    />
                                    <SelectFormField
                                        id="input-pain-with-periods"
                                        className="col-span-12 md:col-span-6 xl:col-span-4"
                                        label="PAIN WITH PERIODS"
                                        required
                                        field={store.painWithPeriods}
                                        options={YesNo.getValues()}
                                        optionValue={(value: string) => value}
                                        optionLabel={(value: string) => YesNo.getLabel(value)}
                                        placeholder="Select..."
                                    />
                                    <Observer>
                                        {() => {
                                            if (store.painWithPeriods.value !== "yes") {
                                                return null
                                            }

                                            return (
                                                <MultiSelectFormField
                                                    id="input-duration-of-pain"
                                                    className="col-span-12 md:col-span-6 xl:col-span-4"
                                                    label="DURATION OF PAIN"
                                                    field={store.durationOfPain}
                                                    options={PainDuration.getValues()}
                                                    placeholder="Select day..."
                                                />
                                            )
                                        }}
                                    </Observer>
                                </>
                            );
                        }}</Observer>
                    </div>
                </FormSectionContent>
            </FormCardSection>

            {/* Inter-menstrual Spotting/Bleeding & Post Coital Bleeding Section */}
            <Observer>{() => {
                // Show bleeding section only for Reproductive and post Menarche
                // Hide when Pre-Menarche or nothing is selected
                const menstrualStatus = store.menstrualStatus.value;
                const showBleedingSection = menstrualStatus === "Reproductive" || menstrualStatus === "post Menarche";

                if (!showBleedingSection) {
                    return null;
                }

                return (
                    <FormCardSection>
                        <FormSectionContent className="p-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:divide-x divide-gray-200">
                                {/* Inter-menstrual Spotting/Bleeding */}
                                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                                    <div className="text-sm font-medium">INTER-MENSTRUAL SPOTTING/BLEEDING</div>
                                    <Observer>
                                        {() => (
                                            <RadioGroup
                                                value={store.interMenstrualBleeding.value || ""}
                                                onValueChange={(value) => {
                                                    store.interMenstrualBleeding.set(value);
                                                }}
                                                className="flex flex-row gap-3"
                                            >
                                                <RadioField value="yes" label="Yes" id="inter-bleeding-yes" />
                                                <RadioField value="no" label="No" id="inter-bleeding-no" />
                                            </RadioGroup>
                                        )}
                                    </Observer>
                                </div>

                                {/* Post Coital Bleeding */}
                                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 md:pl-4">
                                    <div className="text-sm font-medium">POST COITAL BLEEDING (PCB)</div>
                                    <Observer>
                                        {() => (
                                            <RadioGroup
                                                value={store.postCoitalBleeding.value || ""}
                                                onValueChange={(value) => {
                                                    store.postCoitalBleeding.set(value);
                                                }}
                                                className="flex flex-row gap-3"
                                            >
                                                <RadioField value="yes" label="Yes" id="post-coital-bleeding-yes" />
                                                <RadioField value="no" label="No" id="post-coital-bleeding-no" />
                                            </RadioGroup>
                                        )}
                                    </Observer>
                                </div>
                            </div>
                        </FormSectionContent>
                    </FormCardSection>
                );
            }}</Observer>

            <FormSectionSeparator />

            {/* Micturition, Bowels & Weight Changes*/}
            <FormCardSection>
                <FormSectionHeader>
                    <FormSectionTitle>Other Details</FormSectionTitle>
                </FormSectionHeader>
                <FormSectionContent className="p-6">
                    <div className="grid grid-cols-12 gap-6">
                        <SelectFormField
                            id="input-micturition"
                            className="col-span-12 md:col-span-6 xl:col-span-4"
                            label="MICTURITION"
                            field={store.micturition}
                            options={MicturitionStatus.getValues()}
                            optionValue={(value: string) => value}
                            optionLabel={(value: string) => MicturitionStatus.getLabel(value)}
                            placeholder="Select..."
                        />
                        <SelectFormField
                            id="input-bowels"
                            className="col-span-12 md:col-span-6 xl:col-span-4"
                            label="BOWELS"
                            field={store.bowels}
                            options={BowelsStatus.getValues()}
                            optionValue={(value: string) => value}
                            optionLabel={(value: string) => BowelsStatus.getLabel(value)}
                            placeholder="Select..."
                        />
                        <SelectFormField
                            id="input-recent-weight-change"
                            label="RECENT WEIGHT CHANGE"
                            field={store.recentWeightChange}
                            className="col-span-12 md:col-span-6 xl:col-span-4"
                            options={RecentWeightChange.getValues()}
                            optionValue={(value: string) => value}
                            optionLabel={(value: string) => RecentWeightChange.getLabel(value)}
                            placeholder="Select..."
                        />
                        <TextareaFormField
                            id="input-micturition-comments"
                            className="col-span-12 md:col-span-6 xl:col-span-4"
                            label="MICTURITION COMMENTS"
                            field={store.micturitionComments}
                            placeholder="Additional comments..."
                            rows={3}
                        />

                        <TextareaFormField
                            id="input-bowels-comments"
                            className="col-span-12 md:col-span-6 xl:col-span-4"
                            label="BOWELS COMMENTS"
                            field={store.bowelsComments}
                            placeholder="Additional comments..."
                            rows={3}
                        />

                        <TextareaFormField
                            id="v-wcc"
                            className="col-span-12 md:col-span-6 xl:col-span-4"
                            label="WEIGHT CHANGE COMMENTS"
                            field={store.recentWeightChangeComments as any}
                            placeholder="Enter details..."
                            rows={3}
                        />
                    </div>
                </FormSectionContent>
            </FormCardSection>
        </FormCard>
    );
}




