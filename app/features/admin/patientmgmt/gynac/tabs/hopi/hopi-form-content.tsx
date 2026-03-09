import {
    BowelsStatus,
    CervicalScreeningResult,
    CervicalScreeningType,
    ConsultationMode,
    Contraception,
    MenstrualFlow,
    MenstrualPattern,
    MenstrualStatus,
    MicturitionStatus,
    PainDuration,
    RecentWeightChange,
    VisitCategory,
    YesNo
} from "@/domain/common/models/gyanerecord";
import {
    FormCard,
    FormCardSection,
    FormSectionContent,
    FormSectionHeader,
    FormSectionSeparator,
    FormSectionTitle
} from "@/features/shared/components/card/form-card";
import { gynecologyNamespace } from "@/i18n/namespaces";
import { MultiSelectFormField } from "@/ui/components/custom-styling -colors-multi-select/multiselctfield";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { RadioField } from "@/ui/components/radio-field";
import { RadioGroup } from "@/ui/components/radio/radio-group";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { alphanumericFormatter, digitsOnlyFormatter } from "@/ui/input-formatters";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { usegyaneStore } from "../../gynaecological-visit-form/context";
import { LMPFormField } from "./lmp-field";
import { useEffect } from "react";
import { logger } from "@/core/utils/logger";
import { MenopauseYearField } from "@/ui/components/date-field/menopause-year-field";
import { lengthLimitingFormatter } from "@/ui/input-formatters/base-formatters";
// Inner form component without scroll containers
export function HOPiFormContent() {
    const store = usegyaneStore();
    const { t } = useTranslation(gynecologyNamespace);
    // Transcription logic moved to useGynacTranscription hook logic

    useEffect(() => {
        const apptDetails = store.visitApptStore.optApptDetails;

        if (apptDetails?.consultationMode?.value) {
            let mode = apptDetails.consultationMode.value;
            // Map variations to "Online"
            if (mode && mode.toLowerCase() === "online") {
                mode = ConsultationMode.ONLINE.value;
            }
            store.formStore.consultationMode.set(mode);
        } else if (!store.formStore.consultationMode.value) {
            store.formStore.consultationMode.set(ConsultationMode.ONLINE.value);
        }
    }, [store.visitApptStore.optApptDetails]);



    return (
        <FormCard>
            {/* Visit Details Section */}
            <FormCardSection>
                <FormSectionHeader>
                    <FormSectionTitle>{t("visit.details.title")}</FormSectionTitle>
                </FormSectionHeader>
                <FormSectionContent className="p-6">
                    <div className="flex flex-wrap gap-x-6 gap-y-4 items-start">
                        <TextFormField
                            id="input-visit-number"
                            label={t("visit.details.number")}
                            required
                            className="flex-1 min-w-[200px] gap-1"
                            field={store.formStore.visitNumber}
                            disabled
                        />
                        <DateFormField
                            id="input-visit-date"
                            label={t("visit.details.date")}
                            required
                            className="flex-1 min-w-[200px] gap-1"
                            field={store.formStore.visitDate}
                            disabled
                        />

                        <TextFormField
                            id="input-visit-time"
                            label={t("visit.details.time")}
                            type="time"
                            required
                            className="flex-1 min-w-[200px] gap-1"
                            field={store.formStore.visitTime}
                            placeholder="HH:MM"
                            disabled
                        />

                        <Observer>
                            {() => (
                                <SelectFormField
                                    id="input-consultation-mode"
                                    label={t("visit.details.consultation.mode")}
                                    required
                                    className="flex-1 min-w-[200px]"
                                    field={store.formStore.consultationMode}
                                    options={ConsultationMode.getValues()}
                                    optionValue={(value: string) => value}
                                    optionLabel={(value: string) => ConsultationMode.getLabel(value)}
                                // disabled={!!store.visitApptStore.optApptDetails}
                                />
                            )}
                        </Observer>

                        <TextFormField
                            id="input-seen-by"
                            placeholder="Enter provider name"
                            className="flex-1 min-w-[200px]"
                            required
                            label={t("visit.details.seen.by")}
                            field={store.formStore.doctorName}
                            disabled
                        />

                        <Observer>{() => {
                            const currentValue = store.formStore.visitCategory.value;
                            const isSpecialCategory = currentValue === "Follow-up" || currentValue === "Triage";
                            const baseOptions = VisitCategory.getValues();

                            // If it's a special category (Follow-up or Triage pre-filled),
                            // we show ONLY that category and disable the field.
                            const options = isSpecialCategory ? [currentValue] : baseOptions;

                            return (
                                <SelectFormField
                                    id="input-visit-category"
                                    label="Visit Category"
                                    required
                                    className="flex-1 min-w-[200px]"
                                    field={store.formStore.visitCategory}
                                    options={options}
                                    optionValue={(value: string) => value}
                                    optionLabel={(value: string) => VisitCategory.getLabel(value)}
                                // disabled={isSpecialCategory}
                                // disabled

                                />
                            );
                        }}</Observer>
                        {/* 
                        <Observer>{() => {
                            // In edit mode, show branch name as disabled text field
                            if (store.isEdit && store.branchName.value) {
                                return (
                                    <TextFormField
                                        id="input-branch-name"
                                        label="Branch"
                                        className="flex-1 min-w-[200px]"
                                        field={store.branchName}
                                        disabled
                                    />
                                );
                            }

                            // In add mode, show branch selector
                            return (
                                <SelectFormField
                                    id="input-branch"
                                    label="Branch"
                                    placeholder="Select Branch"
                                    className="flex-1 min-w-[200px]"
                                    field={store.formStore.branch}
                                    options={store.branchOptions}
                                    optionValue={(option: any) => parseInt(option.branchId)}
                                    optionLabel={(option: any) => option.name}
                                />
                            );
                        }}</Observer> */}
                        <Observer>{() => {
                            // In edit mode, show branch name as disabled text field
                            if (store.isEdit && store.branchName.value) {
                                return (
                                    <TextFormField
                                        id="input-branch-name"
                                        label="Branch"
                                        className="flex-1 min-w-[200px]"
                                        field={store.branchName}
                                        disabled
                                    />
                                );
                            }

                            // In add mode, show branch name as disabled text field
                            return (
                                <TextFormField
                                    id="input-branch-name"
                                    label="Branch"
                                    className="flex-1 min-w-[200px]"
                                    field={store.formStore.branchName}
                                    disabled
                                />
                            );
                        }}</Observer>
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
                            className="col-span-12 md:col-span-6"
                            label={t("present.complaint.label")}
                            field={store.formStore.complaints}
                            placeholder="Enter complaints..."
                            rows={4}
                        />

                        <TextareaFormField
                            id="input-doctor-private-notes"
                            className="col-span-12 md:col-span-6"
                            label="Doctor Private Notes"
                            field={store.formStore.doctorPrivateNotes}
                            placeholder="Enter private notes (not visible to patient)..."
                            rows={4}
                        />
                    </div>
                </FormSectionContent>
            </FormCardSection>
            {/* Cervical Cancer Screening Section */}
            <FormCardSection>
                <FormSectionHeader>
                    <FormSectionTitle>{t("cervical.screening.title")}</FormSectionTitle>
                </FormSectionHeader>
                <FormSectionContent className="p-6">
                    <Observer>{() => {
                        const isDone = store.formStore.cervicalScreeningDone.value === "Yes";
                        const hasType = !!store.formStore.cervicalScreeningType.value;

                        return (
                            <div className="grid grid-cols-12 gap-6">
                                <SelectFormField
                                    id="input-cervical-screening-done"
                                    className="col-span-12 md:col-span-6 xl:col-span-3"
                                    label={t("cervical.screening.done")}
                                    field={store.formStore.cervicalScreeningDone}
                                    options={YesNo.getValues()}
                                    optionValue={(value: string) => value}
                                    optionLabel={(value: string) => YesNo.getLabel(value)}
                                    placeholder="Select..."
                                />

                                {isDone && (
                                    <SelectFormField
                                        id="input-cervical-screening-type"
                                        className="col-span-12 md:col-span-6 xl:col-span-3"
                                        label={t("cervical.screening.type")}
                                        required
                                        field={store.formStore.cervicalScreeningType}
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
                                            label={t("cervical.screening.date.last")}
                                            required
                                            field={store.formStore.cervicalScreeningLastDate}
                                        />
                                        <SelectFormField
                                            id="input-cervical-screening-result"
                                            className="col-span-12 md:col-span-6 xl:col-span-3"
                                            label={t("cervical.screening.result")}
                                            required
                                            field={store.formStore.cervicalScreeningResult}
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
                    <FormSectionTitle>{t("menstrual.details.title")}</FormSectionTitle>
                </FormSectionHeader>
                <FormSectionContent className="p-6">
                    <div className="grid grid-cols-12 gap-6">
                        <SelectFormField
                            id="input-menstrual-status"
                            className="col-span-12 md:col-span-6 xl:col-span-4"
                            label={t("menstrual.details.status")}
                            field={store.formStore.menstrualStatus}
                            options={MenstrualStatus.getValues()}
                            optionValue={(value: string) => value}
                            optionLabel={(value: string) => MenstrualStatus.getLabel(value)}
                            placeholder="Select..."
                        />

                        <Observer>{() => {
                            const menstrualStatus = store.formStore.menstrualStatus.value;
                            const showLmp = menstrualStatus === "Reproductive";
                            const showMenopauseYear = menstrualStatus === "Post Menarche";
                            const showParaAndContraception = menstrualStatus === "Reproductive" || menstrualStatus === "Post Menarche";

                            // For Pre-Menarche or no selection, show nothing
                            if (!showParaAndContraception) {
                                return null;
                            }

                            return (
                                <>
                                    {showLmp && (
                                        <LMPFormField
                                            label={t("menstrual.details.lmp")}
                                            required
                                            field={store.formStore.lmp}
                                        />
                                    )}
                                    {showMenopauseYear && (
                                        <MenopauseYearField
                                            className="col-span-12 md:col-span-6 xl:col-span-4"
                                            label={t("menstrual.details.menopause.year")}
                                            required
                                            field={store.formStore.menopauseAttainedYear}
                                            allowClear={true}
                                            disableFutureYears  // ✅ only this line added
                                        />
                                    )}

                                    <TextFormField
                                        id="input-para"
                                        inputFormatters={[alphanumericFormatter()]}
                                        className="col-span-12 md:col-span-6 xl:col-span-4"
                                        label={t("menstrual.details.para")}
                                        required
                                        field={store.formStore.para}
                                        placeholder="e.g. 2"
                                    />

                                    <SelectFormField
                                        id="input-contraception"
                                        className="col-span-12 md:col-span-6 xl:col-span-4"
                                        label={t("menstrual.details.contraception")}
                                        required
                                        field={store.formStore.contraception}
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
                            const menstrualStatus = store.formStore.menstrualStatus.value;
                            const showMenstrualDetails = menstrualStatus === "Reproductive" || menstrualStatus === "Post Menarche";

                            if (!showMenstrualDetails) {
                                return null;
                            }

                            return (
                                <>
                                    <SelectFormField
                                        id="input-menstrual-pattern"
                                        className="col-span-12 md:col-span-6 xl:col-span-4"
                                        label={t("menstrual.details.pattern")}
                                        required
                                        field={store.formStore.menstrualPattern}
                                        options={MenstrualPattern.getValues()}
                                        optionValue={(value: string) => value}
                                        optionLabel={(value: string) => MenstrualPattern.getLabel(value)}
                                        placeholder="Select pattern..."
                                    />
                                    <TextFormField
                                        id="input-menarche-age"
                                        className="col-span-12 md:col-span-6 xl:col-span-4"
                                        label={t("menstrual.details.menarche.age")}
                                        required
                                        field={store.formStore.menarcheAge}
                                        placeholder="e.g. 13"
                                        inputFormatters={[digitsOnlyFormatter()]}
                                    />
                                    <SelectFormField
                                        id="input-flow"
                                        className="col-span-12 md:col-span-6 xl:col-span-4"
                                        label={t("menstrual.details.flow")}
                                        required
                                        field={store.formStore.flow}
                                        options={MenstrualFlow.getValues()}
                                        optionValue={(value: string) => value}
                                        optionLabel={(value: string) => MenstrualFlow.getLabel(value)}
                                        placeholder="Select..."
                                    />
                                    <TextFormField
                                        id="input-cycle-length"
                                        className="col-span-12 md:col-span-6 xl:col-span-4"
                                        label={t("menstrual.details.cycle.length")}
                                        required
                                        field={store.formStore.cycleLength}
                                        placeholder="Days between cycles"
                                    />
                                    <TextFormField
                                        id="input-bleeding-duration"
                                        className="col-span-12 md:col-span-6 xl:col-span-4"
                                        label={t("menstrual.details.bleeding.duration")}
                                        required
                                        inputFormatters={[digitsOnlyFormatter()]}
                                        field={store.formStore.bleedingDuration}
                                        placeholder="Days of bleeding"
                                    />
                                    <SelectFormField
                                        id="input-pain-with-periods"
                                        className="col-span-12 md:col-span-6 xl:col-span-4"
                                        label={t("menstrual.details.pain.present")}
                                        required
                                        field={store.formStore.painWithPeriods}
                                        options={YesNo.getValues()}
                                        optionValue={(value: string) => value}
                                        optionLabel={(value: string) => YesNo.getLabel(value)}
                                        placeholder="Select..."
                                    />
                                    <Observer>
                                        {() => {
                                            if (store.formStore.painWithPeriods.value !== "Yes") {
                                                return null
                                            }

                                            return (
                                                <MultiSelectFormField
                                                    id="input-duration-of-pain"
                                                    className="col-span-12 md:col-span-6 xl:col-span-4"
                                                    label={t("menstrual.details.pain.duration")}
                                                    field={store.formStore.durationOfPain}
                                                    options={PainDuration.getValues()}
                                                    maxDisplay={PainDuration.getValues().length}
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
                const menstrualStatus = store.formStore.menstrualStatus.value;
                const showBleedingSection = menstrualStatus === "Reproductive" || menstrualStatus === "post Menarche";

                if (!showBleedingSection) {
                    return null;
                }

                return (
                    <FormCardSection>
                        <FormSectionContent className="p-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:divide-x divide-gray-200">
                                {
                                    /* Inter-menstrual Spotting/Bleeding */
                                }
                                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                                    <div className="text-sm font-medium">{t("menstrual.details.inter.menstrual.bleeding")}</div>
                                    <Observer>
                                        {() => (
                                            <RadioGroup
                                                value={store.formStore.interMenstrualBleeding.value || ""}
                                                onValueChange={(value) => {
                                                    store.formStore.interMenstrualBleeding.set(value);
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
                                    <div className="text-sm font-medium">{t("menstrual.details.post.coital.bleeding")}</div>
                                    <Observer>
                                        {() => (
                                            <RadioGroup
                                                value={store.formStore.postCoitalBleeding.value || ""}
                                                onValueChange={(value) => {
                                                    store.formStore.postCoitalBleeding.set(value);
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
                    <FormSectionTitle>{t("other.details.title")}</FormSectionTitle>
                </FormSectionHeader>
                <FormSectionContent className="p-6">
                    <div className="grid grid-cols-12 gap-6">
                        <SelectFormField
                            id="input-micturition"
                            className="col-span-12 md:col-span-6 xl:col-span-4"
                            label={t("other.details.micturition.label")}
                            field={store.formStore.micturition}
                            options={MicturitionStatus.getValues()}
                            optionValue={(value: string) => value}
                            optionLabel={(value: string) => MicturitionStatus.getLabel(value)}
                            placeholder="Select..."
                        />
                        <SelectFormField
                            id="input-bowels"
                            className="col-span-12 md:col-span-6 xl:col-span-4"
                            label={t("other.details.bowels.label")}
                            field={store.formStore.bowels}
                            options={BowelsStatus.getValues()}
                            optionValue={(value: string) => value}
                            optionLabel={(value: string) => BowelsStatus.getLabel(value)}
                            placeholder="Select..."
                        />
                        <SelectFormField
                            id="input-recent-weight-change"
                            label={t("other.details.weight.change.recent")}
                            field={store.formStore.recentWeightChange}
                            className="col-span-12 md:col-span-6 xl:col-span-4"
                            options={RecentWeightChange.getValues()}
                            optionValue={(value: string) => value}
                            optionLabel={(value: string) => RecentWeightChange.getLabel(value)}
                            placeholder="Select..."
                        />
                        <TextareaFormField
                            id="input-micturition-comments"
                            className="col-span-12 md:col-span-6 xl:col-span-4"
                            label={t("other.details.micturition.comments")}
                            field={store.formStore.micturitionComments}
                            placeholder="Additional comments..."
                            rows={3}
                        />

                        <TextareaFormField
                            id="input-bowels-comments"
                            className="col-span-12 md:col-span-6 xl:col-span-4"
                            label={t("other.details.bowels.comments")}
                            field={store.formStore.bowelsComments}
                            placeholder="Additional comments..."
                            rows={3}
                        />

                        <TextareaFormField
                            id="v-wcc"
                            className="col-span-12 md:col-span-6 xl:col-span-4"
                            label={t("other.details.weight.change.comments")}
                            field={store.formStore.recentWeightChangeComments}
                            placeholder="Enter details..."
                            rows={3}
                        />
                    </div>
                </FormSectionContent>
            </FormCardSection>
        </FormCard>
    );
}

