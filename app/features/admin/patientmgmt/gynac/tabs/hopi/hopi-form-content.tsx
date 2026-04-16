import {
    BowelsStatus, CervicalScreeningResult, CervicalScreeningType,
    ConsultationMode, Contraception, MenstrualFlow, MenstrualPattern,
    MenstrualStatus, MicturitionStatus, PainDuration, RecentWeightChange,
    VisitCategory, YesNo
} from "@/domain/common/models/gyanerecord";
import {
    FormCardSection, FormSectionContent,
    FormSectionHeader, FormSectionSeparator, FormSectionTitle
} from "@/features/shared/components/card/form-card";
import { gynecologyNamespace } from "@/i18n/namespaces";
import { MultiSelectFormField } from "@/ui/components/custom-styling -colors-multi-select/multiselctfield";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { RadioField } from "@/ui/components/radio-field";
import { RadioGroup } from "@/ui/components/radio/radio-group";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { alphanumericFormatter, digitsOnlyFormatter, lengthLimitingFormatter } from "@/ui/input-formatters";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { usegyaneStore } from "../../gynaecological-visit-form/context";
import { LMPFormField } from "./lmp-field";
import { useEffect, useId } from "react";
import { MenopauseYearField } from "@/ui/components/date-field/menopause-year-field";
import dayjs from "dayjs";
import {
    COMPLAINTS_MAX_LENGTH,
    COMMENTS_MAX_LENGTH
} from "@/domain/common/const/addanc-const";
import { MAX_15 } from "@/domain/common/const/textarea-const";
import { Button } from "@/ui/components/button";
import { Info, XCircle } from "lucide-react";
import { TooltipView } from "@/ui/components/tooltip/tooltip";
import { CheckboxItem } from "@/ui/components/checkbox/checkbox";

export function HOPiFormContent() {
    const store = usegyaneStore();
    return (
        <div className="flex flex-col gap-0">
            {!store.isReadOnly && !store.isEdit && store.visitNumber.value !== "1" && (
                <div className="flex justify-end px-6 py-2 bg-slate-50 border-b border-default">
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={() => store.formStore.clearAll()}
                    >
                        <XCircle className="size-4" />
                        Clear All Section Data
                    </Button>
                </div>
            )}
            <VisitDetailsSection />
            <PresentComplaintSection />
            <CervicalScreeningSection />
            <MenstrualDetailsSection />
            <BleedingSection />
            <OtherDetailsSection />
        </div>
    );
}


function ClearSectionButton({ onClick, label = "Clear Section" }: { onClick: () => void, label?: string }) {
    return (
        <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-rose-500 hover:text-rose-600 hover:bg-rose-50 gap-1.5"
            onClick={onClick}
        >
            <XCircle className="size-3.5" />
            <span className="text-[10px] font-bold uppercase ">{label}</span>
        </Button>
    );
}

function AutoFillSwitch({
    checked,
    onChange,
    label = "Auto-fill from previous visit",
    tooltipContent
}: {
    checked: boolean,
    onChange: (val: boolean) => void,
    label?: string,
    tooltipContent?: string
}) {
    const uid = useId();
    const checkboxId = `autofill-switch-${uid}`;

    return (
        <div className="flex items-center gap-2 px-3 py-1   border-primary-100 transition-colors ">
            <CheckboxItem
                id={checkboxId}
                checked={checked}
                onCheckedChange={onChange}
                label={
                    <span className="text-[10px] font-bold uppercase text-primary">
                        {label}
                    </span>
                }
            />
            <TooltipView
                trigger={<Info className="size-3 text-primary/60 cursor-help" />}
                content={tooltipContent || "Fetch data from previous visit if available"}
            />
        </div>
    );
}

// ─── Visit Details ────────────────────────────────────────────────────────────
function VisitDetailsSection() {
    const store = usegyaneStore();
    const { t } = useTranslation(gynecologyNamespace);

    useEffect(() => {
        const apptDetails = store.visitApptStore.optApptDetails;
        if (apptDetails?.consultationMode?.value) {
            let mode = apptDetails.consultationMode.value;
            if (mode && mode.toLowerCase() === "online") {
                mode = ConsultationMode.ONLINE.value;
            }
            store.formStore.consultationMode.set(mode);
        } else if (!store.formStore.consultationMode.value) {
            store.formStore.consultationMode.set(ConsultationMode.ONLINE.value);
        }
    }, [store.visitApptStore.optApptDetails]);

    return (
        <FormCardSection>
            <FormSectionHeader className="flex items-center justify-between w-full pr-4">
                <FormSectionTitle>{t("visit.details.title")}</FormSectionTitle>

                {!store.isReadOnly && store.visitNumber.value !== "1" && (
                    <div className="flex items-center gap-2">
                        <Observer>
                            {() => {
                                const hasPrev = !!store.previousVisitData;
                                const isEdit = store.isEdit;

                                return !isEdit && hasPrev ? (
                                    <AutoFillSwitch
                                        checked={store.formStore.hopiAutoFill}
                                        onChange={(val) => store.formStore.toggleHopiAutoFill(val)}
                                        tooltipContent={store.previousVisitData?.visitHeaderEntity?.visitDate
                                            ? `Fetch data from visit on ${dayjs(store.previousVisitData.visitHeaderEntity.visitDate).format("DD/MM/YYYY")}`
                                            : undefined}
                                    />
                                ) : null;
                            }}
                        </Observer>

                        {!store.isEdit && (
                            <ClearSectionButton onClick={() => store.formStore.clearHOPI()} />
                        )}
                    </div>
                )}
            </FormSectionHeader>
            <FormSectionContent className="@container/vd">
                <div className="grid grid-cols-12 gap-4 p-4 @lg/vd:p-6">
                    <TextFormField
                        id="input-visit-number"
                        label={t("visit.details.number")}
                        required

                        className="col-span-12 @lg/vd:col-span-6 @3xl/vd:col-span-4"
                        field={store.formStore.visitNumber}
                        disabled
                    />
                    <DateFormField
                        id="input-visit-date"
                        label={t("visit.details.date")}
                        required
                        className="col-span-12 @lg/vd:col-span-6 @3xl/vd:col-span-4"

                        field={store.formStore.visitDate}
                        disabled
                    />
                    <TextFormField
                        id="input-visit-time"
                        label={t("visit.details.time")}
                        type="time"
                        required
                        className="col-span-12 @lg/vd:col-span-6 @3xl/vd:col-span-4"

                        field={store.formStore.visitTime}
                        placeholder="HH:MM"
                        disabled
                    />
                    <TextFormField
                        id="input-seen-by"
                        placeholder="Enter provider name"
                        className="col-span-12 @lg/vd:col-span-6 @3xl/vd:col-span-4"
                        required
                        label={t("visit.details.seen.by")}
                        field={store.formStore.doctorName}
                        disabled
                    />
                    <Observer>

                        {() => {
                            if (store.isEdit && store.branchName.value) {
                                return (
                                    <TextFormField
                                        id="input-branch-name"
                                        label={t("visit.details.branch")}
                                        className="col-span-12 @lg/vd:col-span-6 @3xl/vd:col-span-4"
                                        field={store.branchName}
                                        disabled
                                    />
                                );
                            }

                            return (
                                <SelectFormField
                                    id="input-branch-name"
                                    label={t("visit.details.branch")}
                                    placeholder="Select Branch"
                                    className="col-span-12 @lg/vd:col-span-6 @3xl/vd:col-span-4"
                                    field={store.formStore.branchName}
                                    options={store.branchOptions}  // ← Uses branch options array
                                    optionValue={(option: any) => option.branchId || option}
                                    optionLabel={(option: any) => option.name || option}
                                // Enabled for selection
                                />
                            );
                        }}
                    </Observer>
                    <Observer>
                        {() => (
                            <SelectFormField
                                id="input-consultation-mode"
                                label={t("visit.details.consultation.mode")}
                                required
                                className="col-span-12 @lg/vd:col-span-6 @3xl/vd:col-span-4"
                                field={store.formStore.consultationMode}
                                options={ConsultationMode.getValues()}
                                optionValue={(value: string) => value}
                                optionLabel={(value: string) => ConsultationMode.getLabel(value)}
                            />
                        )}
                    </Observer>

                    <Observer>
                        {() => {
                            const currentValue = store.formStore.visitCategory.value;
                            const isSpecialCategory = currentValue === "Follow-up" || currentValue === "Triage";
                            const options = isSpecialCategory ? [currentValue] : VisitCategory.getValues();
                            return (
                                <SelectFormField
                                    id="input-visit-category"
                                    label={t("visit.details.category")}
                                    required
                                    className="col-span-12 @lg/vd:col-span-6 @3xl/vd:col-span-4"
                                    field={store.formStore.visitCategory}
                                    options={options}
                                    optionValue={(value: string) => value}
                                    optionLabel={(value: string) => VisitCategory.getLabel(value)}
                                />
                            );
                        }}
                    </Observer>

                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}

// ─── Present Complaint ────────────────────────────────────────────────────────
function PresentComplaintSection() {
    const store = usegyaneStore();
    const { t } = useTranslation(gynecologyNamespace);

    return (

        <FormCardSection>

            <FormSectionContent className="@container/pc">
                <div className="grid grid-cols-1 gap-4 p-4 @lg/pc:p-6 @2xl/pc:grid-cols-12">
                    <TextareaFormField
                        id="input-complaints"
                        className="@2xl/pc:col-span-6"
                        label={t("present.complaint.label")}
                        field={store.formStore.complaints}
                        placeholder="Enter complaints..."
                        rows={4}
                        maxLength={COMPLAINTS_MAX_LENGTH}
                        showCharacterCount={true}
                        inputFormatters={[lengthLimitingFormatter(COMPLAINTS_MAX_LENGTH)]}
                    />
                    <TextareaFormField
                        id="input-doctor-private-notes"
                        className="@2xl/pc:col-span-6"
                        label={t("visit.details.doctor_private_notes")}
                        field={store.formStore.doctorPrivateNotes}
                        placeholder="Enter private notes (not visible to patient)..."
                        rows={4}
                        maxLength={COMPLAINTS_MAX_LENGTH}
                        showCharacterCount={true}
                        inputFormatters={[lengthLimitingFormatter(COMPLAINTS_MAX_LENGTH)]}
                    />
                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}

// ─── Cervical Screening ───────────────────────────────────────────────────────
function CervicalScreeningSection() {
    const store = usegyaneStore();
    const { t } = useTranslation(gynecologyNamespace);

    return (
        <FormCardSection>
            <FormSectionSeparator />
            <FormSectionHeader className="flex justify-between items-center w-full pr-4">
                <FormSectionTitle>{t("cervical.screening.title")}</FormSectionTitle>
                {!store.isReadOnly && store.visitNumber.value !== "1" && (
                    <div className="flex items-center gap-2">
                        <Observer>
                            {() => {
                                const hasPrev = !!store.previousVisitData;
                                const isEdit = store.isEdit;
                                return !isEdit && hasPrev ? (
                                    <AutoFillSwitch
                                        checked={store.formStore.cervicalAutoFill}
                                        onChange={(val) => store.formStore.toggleCervicalAutoFill(val)}
                                        tooltipContent={store.previousVisitData?.visitHeaderEntity?.visitDate
                                            ? `Fetch data from visit on ${dayjs(store.previousVisitData.visitHeaderEntity.visitDate).format("DD/MM/YYYY")}`
                                            : undefined}
                                    />
                                ) : null;
                            }}
                        </Observer>

                        {!store.isEdit && (
                            <ClearSectionButton onClick={() => store.formStore.clearCervicalScreening()} />
                        )}
                    </div>
                )}
            </FormSectionHeader>
            <FormSectionContent className="@container/cs">
                <Observer>
                    {() => {
                        const isDone = store.formStore.cervicalScreeningDone.value === "Yes";
                        const hasType = !!store.formStore.cervicalScreeningType.value;
                        return (
                            <div className="grid grid-cols-12 gap-4 p-4 @lg/cs:p-6">
                                <SelectFormField
                                    id="input-cervical-screening-done"
                                    className="col-span-6 @lg/cs:col-span-6 @3xl/cs:col-span-3"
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
                                        className="col-span-6 @lg/cs:col-span-6 @3xl/cs:col-span-3"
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
                                        <MenopauseYearField
                                            id="input-cervical-screening-date"
                                            className="col-span-6 @lg/cs:col-span-6 @3xl/cs:col-span-3"
                                            label={t("cervical.screening.date.last")}
                                            required
                                            field={store.formStore.cervicalScreeningLastDate}
                                            disableFutureYears
                                        />
                                        <SelectFormField
                                            id="input-cervical-screening-result"
                                            className="col-span-6 @lg/cs:col-span-6 @3xl/cs:col-span-3"
                                            label={t("cervical.screening.result")}
                                            required
                                            field={store.formStore.cervicalScreeningResult}
                                            options={CervicalScreeningResult.getValues()}
                                            optionValue={(value: string) => value}
                                            optionLabel={(value: string) => CervicalScreeningResult.getLabel(value)}
                                            placeholder="Select result..."
                                        />
                                        {store.formStore.cervicalScreeningResult.value === "Abnormal" && (
                                            <div className="col-span-12">
                                                <TextareaFormField
                                                    id="input-cervical-cancer-screening"
                                                    label={t("cervical.screening.cancer_screening")}
                                                    field={store.formStore.cervicalScreeningComments}
                                                    placeholder="Enter details..."
                                                    rows={3}
                                                    maxLength={500}
                                                    showCharacterCount={true}
                                                    inputFormatters={[lengthLimitingFormatter(500)]}
                                                />
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        );
                    }}
                </Observer>
            </FormSectionContent>
        </FormCardSection>
    );
}

// ─── Menstrual Details ────────────────────────────────────────────────────────
function MenstrualDetailsSection() {
    const store = usegyaneStore();
    const { t } = useTranslation(gynecologyNamespace);

    return (
        <FormCardSection>
            <FormSectionSeparator />
            <FormSectionHeader className="flex justify-between items-center w-full pr-4">
                <FormSectionTitle>{t("menstrual.details.title")}</FormSectionTitle>
                {!store.isReadOnly && store.visitNumber.value !== "1" && (
                    <div className="flex items-center gap-2">
                        <Observer>
                            {() => {
                                const hasPrev = !!store.previousVisitData;
                                const isEdit = store.isEdit;
                                return !isEdit && hasPrev ? (
                                    <AutoFillSwitch
                                        checked={store.formStore.menstrualAutoFill}
                                        onChange={(val) => store.formStore.toggleMenstrualAutoFill(val)}
                                        tooltipContent={store.previousVisitData?.visitHeaderEntity?.visitDate
                                            ? `Fetch data from visit on ${dayjs(store.previousVisitData.visitHeaderEntity.visitDate).format("DD/MM/YYYY")}`
                                            : undefined}
                                    />
                                ) : null;
                            }}
                        </Observer>

                        {!store.isEdit && (
                            <ClearSectionButton onClick={() => store.formStore.clearMenstrualDetails()} />
                        )}
                    </div>
                )}
            </FormSectionHeader>
            <FormSectionContent className="@container/md">
                <div className="grid grid-cols-12 gap-4 p-4 @lg/md:p-6">
                    <SelectFormField
                        id="input-menstrual-status"
                        className="col-span-6 @lg/md:col-span-6 @3xl/md:col-span-4"
                        label={t("menstrual.details.status")}
                        field={store.formStore.menstrualStatus}
                        options={MenstrualStatus.getValues()}
                        optionValue={(value: string) => value}
                        optionLabel={(value: string) => MenstrualStatus.getLabel(value)}
                        placeholder="Select..."
                    />

                    <Observer>
                        {() => {
                            const menstrualStatus = store.formStore.menstrualStatus.value;
                            const showLmp = menstrualStatus === "Reproductive";
                            const showMenopauseYear = menstrualStatus === "Post Menopausal";
                            const showParaAndContraception = showLmp || showMenopauseYear;

                            if (!showParaAndContraception) return null;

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
                                            className="col-span-6 @lg/md:col-span-6 @3xl/md:col-span-4"
                                            label={t("menstrual.details.menopause.year")}
                                            required
                                            field={store.formStore.menopauseAttainedYear}
                                            allowClear={true}
                                            disableFutureYears
                                        />
                                    )}
                                    <TextFormField
                                        id="input-para"
                                        inputFormatters={[digitsOnlyFormatter()]}
                                        className="col-span-6 @lg/md:col-span-6 @3xl/md:col-span-4"
                                        label={t("menstrual.details.para")}
                                        required
                                        field={store.formStore.para}

                                        placeholder="e.g. 2"
                                        maxLength={2}
                                    />
                                    <SelectFormField
                                        id="input-contraception"
                                        className="col-span-6 @lg/md:col-span-6 @3xl/md:col-span-4"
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
                        }}
                    </Observer>

                    <Observer>
                        {() => {
                            const menstrualStatus = store.formStore.menstrualStatus.value;
                            const showMenstrualDetails = menstrualStatus === "Reproductive" || menstrualStatus === "Post Menopausal";

                            if (!showMenstrualDetails) return null;

                            return (
                                <>
                                    <SelectFormField
                                        id="input-menstrual-pattern"
                                        className="col-span-6 @lg/md:col-span-6 @3xl/md:col-span-4"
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
                                        className="col-span-6 @lg/md:col-span-6 @3xl/md:col-span-4"
                                        label={t("menstrual.details.menarche.age")}
                                        required
                                        field={store.formStore.menarcheAge}
                                        placeholder="e.g. 13"
                                        inputFormatters={[digitsOnlyFormatter()]}
                                        maxLength={3}
                                    />
                                    <SelectFormField
                                        id="input-flow"
                                        className="col-span-6 @lg/md:col-span-6 @3xl/md:col-span-4"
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
                                        className="col-span-6 @lg/md:col-span-6 @3xl/md:col-span-4"
                                        label={t("menstrual.details.cycle.length")}
                                        required
                                        field={store.formStore.cycleLength}
                                        placeholder="Days between cycles"
                                        maxLength={MAX_15}
                                    />
                                    <TextFormField
                                        id="input-bleeding-duration"
                                        className="col-span-6 @lg/md:col-span-6 @3xl/md:col-span-4"
                                        label={t("menstrual.details.bleeding.duration")}
                                        required
                                        inputFormatters={[alphanumericFormatter(), lengthLimitingFormatter(15)]}
                                        field={store.formStore.bleedingDuration}
                                        placeholder="Days of bleeding"

                                    />
                                    <SelectFormField
                                        id="input-pain-with-periods"
                                        className="col-span-6 @lg/md:col-span-6 @3xl/md:col-span-4"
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
                                            if (store.formStore.painWithPeriods.value !== "Yes") return null;
                                            return (
                                                <MultiSelectFormField
                                                    id="input-duration-of-pain"
                                                    className="col-span-6 @lg/md:col-span-6 @3xl/md:col-span-4"
                                                    label={t("menstrual.details.pain.duration")}
                                                    field={store.formStore.durationOfPain}
                                                    options={PainDuration.getValues()}
                                                    maxDisplay={PainDuration.getValues().length}
                                                    placeholder="Select day..."
                                                />
                                            );
                                        }}
                                    </Observer>
                                </>
                            );
                        }}
                    </Observer>

                    <TextareaFormField
                        id="input-menstrual-comments"
                        className="col-span-12"
                        label={t("menstrual.details.comments")}
                        field={store.formStore.menstrualComments}
                        placeholder="Enter menstrual details..."
                        rows={3}
                        maxLength={500}
                        showCharacterCount={true}
                        inputFormatters={[lengthLimitingFormatter(500)]}
                    />
                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}

// ─── Bleeding Section ─────────────────────────────────────────────────────────
function BleedingSection() {
    const store = usegyaneStore();
    const { t } = useTranslation(gynecologyNamespace);

    return (
        <Observer>
            {() => {
                const menstrualStatus = store.formStore.menstrualStatus.value;
                const showBleedingSection = menstrualStatus === "Reproductive" || menstrualStatus === "Post Menopausal";

                if (!showBleedingSection) return null;

                return (
                    <FormCardSection>

                        <FormSectionContent>
                            <div className="flex flex-col sm:flex-row sm:items-start gap-4 p-4 lg:p-6">

                                {/* Inter-menstrual Spotting/Bleeding */}
                                <div className="flex flex-col gap-2 min-w-0">
                                    <div className="text-sm font-medium">
                                        {t("menstrual.details.inter.menstrual.bleeding")}
                                    </div>
                                    <Observer>
                                        {() => (
                                            <RadioGroup
                                                value={store.formStore.interMenstrualBleeding.value || ""}
                                                onValueChange={(value) => store.formStore.interMenstrualBleeding.set(value)}
                                                className="flex flex-row gap-3"
                                            >
                                                <RadioField value="yes" label="Yes" id="inter-bleeding-yes" />
                                                <RadioField value="no" label="No" id="inter-bleeding-no" />
                                            </RadioGroup>
                                        )}
                                    </Observer>
                                </div>

                                <div className="hidden sm:block w-px self-stretch bg-gray-200" />

                                {/* Post Coital Bleeding */}
                                <div className="flex flex-col gap-2 min-w-0">
                                    <div className="text-sm font-medium">
                                        {t("menstrual.details.post.coital.bleeding")}
                                    </div>
                                    <Observer>
                                        {() => (
                                            <RadioGroup
                                                value={store.formStore.postCoitalBleeding.value || ""}
                                                onValueChange={(value) => store.formStore.postCoitalBleeding.set(value)}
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
            }}
        </Observer>
    );
}


function OtherDetailsSection() {
    const store = usegyaneStore();
    const { t } = useTranslation(gynecologyNamespace);

    return (
        <FormCardSection>
            <FormSectionSeparator />
            <FormSectionHeader className="flex justify-between items-center w-full pr-4">
                <FormSectionTitle>{t("other.details.title")}</FormSectionTitle>
                {!store.isReadOnly && store.visitNumber.value !== "1" && (
                    <div className="flex items-center gap-2">
                        <Observer>
                            {() => {
                                const hasPrev = !!store.previousVisitData;
                                const isEdit = store.isEdit;
                                return !isEdit && hasPrev ? (
                                    <AutoFillSwitch
                                        checked={store.formStore.otherAutoFill}
                                        onChange={(val) => store.formStore.toggleOtherAutoFill(val)}
                                        tooltipContent={store.previousVisitData?.visitHeaderEntity?.visitDate
                                            ? `Fetch data from visit on ${dayjs(store.previousVisitData.visitHeaderEntity.visitDate).format("DD/MM/YYYY")}`
                                            : undefined}
                                    />
                                ) : null;
                            }}
                        </Observer>

                        {!store.isEdit && (
                            <ClearSectionButton onClick={() => store.formStore.clearOtherDetails()} />
                        )}
                    </div>
                )}
            </FormSectionHeader>
            <FormSectionContent className="p-6">
                <div className="grid grid-cols-12 gap-6">
                    {/* Row 1 Column 1: Micturition */}
                    <div className="col-span-6 flex flex-col gap-6">
                        <MultiSelectFormField
                            id="input-micturition"
                            label={t("other.details.micturition.label")}
                            field={store.formStore.micturition}
                            options={MicturitionStatus.getValues()}
                            maxDisplay={MicturitionStatus.getValues().length}
                            placeholder="Select..."
                        />
                        <TextareaFormField
                            id="input-micturition-comments"
                            label={t("other.details.micturition.comments")}
                            field={store.formStore.micturitionComments}
                            placeholder="Additional comments..."
                            rows={5}
                            maxLength={COMMENTS_MAX_LENGTH}
                            showCharacterCount={true}
                            inputFormatters={[lengthLimitingFormatter(COMMENTS_MAX_LENGTH)]}
                        />
                    </div>

                    {/* Row 1 Column 2: Bowels */}
                    <div className="col-span-6 flex flex-col gap-6">
                        <SelectFormField
                            id="input-bowels"
                            label={t("other.details.bowels.label")}
                            field={store.formStore.bowels}
                            options={BowelsStatus.getValues()}
                            optionValue={(value: string) => value}
                            optionLabel={(value: string) => BowelsStatus.getLabel(value)}
                            placeholder="Select..."
                        />
                        <TextareaFormField
                            id="input-bowels-comments"
                            label={t("other.details.bowels.comments")}
                            field={store.formStore.bowelsComments}
                            placeholder="Additional comments..."
                            rows={5}
                            maxLength={COMMENTS_MAX_LENGTH}
                            showCharacterCount={true}
                            inputFormatters={[lengthLimitingFormatter(COMMENTS_MAX_LENGTH)]}
                        />
                    </div>

                    {/* Row 2 Column 1: Recent Weight Change */}
                    <div className="col-span-6 flex flex-col gap-6">
                        <SelectFormField
                            id="input-recent-weight-change"
                            label={t("other.details.weight.change.recent")}
                            field={store.formStore.recentWeightChange}
                            options={RecentWeightChange.getValues()}
                            optionValue={(value: string) => value}
                            optionLabel={(value: string) => RecentWeightChange.getLabel(value)}
                            placeholder="Select..."
                        />
                        <TextareaFormField
                            id="v-wcc"
                            label={t("other.details.weight.change.comments")}
                            field={store.formStore.recentWeightChangeComments}
                            placeholder="Enter details..."
                            rows={5}
                            maxLength={COMMENTS_MAX_LENGTH}
                            showCharacterCount={true}
                            inputFormatters={[lengthLimitingFormatter(COMMENTS_MAX_LENGTH)]}
                        />
                    </div>

                    {/* Row 2 Column 2: Coital History */}
                    <div className="col-span-6 flex flex-col gap-6">
                        <TextareaFormField
                            id="input-coital-history"
                            label={t("menstrual.details.coital.history")}
                            field={store.formStore.coitalHistory}
                            placeholder="Enter coital history..."
                            rows={9}
                            maxLength={500}
                            showCharacterCount={true}
                            inputFormatters={[lengthLimitingFormatter(500)]}
                        />
                    </div>
                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}