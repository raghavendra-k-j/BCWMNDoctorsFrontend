import { usegyaneStore } from "../addeditgynac/context";
import {
    FormCard,
    FormCardSection,
    FormSectionHeader,
    FormSectionTitle,
    FormSectionContent,
    FormSectionSeparator
} from "@/features/shared/components/card/form-card";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { digitsOnlyFormatter } from "@/ui/input-formatters";
import { decimalNumberFormatter } from "@/ui/input-formatters/base-formatters";
import { useTranslation } from "react-i18next";
import { gynecologyNamespace } from "@/i18n/namespaces";

export function ExaminationSection() {
    const store = usegyaneStore();
    const { t } = useTranslation(gynecologyNamespace);

    return (
        <FormCard>
            <FormCardSection>
                <FormSectionHeader>
                    <FormSectionTitle>{t("physical.examination.title")}</FormSectionTitle>
                </FormSectionHeader>
                <FormSectionContent className="p-6">
                    <div className="grid grid-cols-12 gap-6">
                        <TextFormField
                            id="input-height"
                            className="col-span-12 md:col-span-2"
                            label={t("physical.examination.height")}
                            field={store.height}
                            placeholder="165"
                            inputFormatters={[decimalNumberFormatter()]}
                        />
                        <TextFormField
                            id="input-weight"
                            className="col-span-12 md:col-span-2"
                            label={t("physical.examination.weight")}
                            field={store.weight}
                            inputFormatters={[decimalNumberFormatter()]}
                            placeholder="e.g. 60"
                        />
                        <TextFormField
                            id="input-bmi"
                            className="col-span-12 md:col-span-2"
                            label={t("physical.examination.bmi")}
                            field={store.bmi}
                            readOnly
                            placeholder="-"
                            disabled

                        />
                        <TextFormField
                            id="input-pulse"
                            className="col-span-12 md:col-span-2"
                            label={t("physical.examination.pulse")}

                            field={store.pulse}
                            placeholder="e.g. 72"
                            inputFormatters={[digitsOnlyFormatter()]}
                        />
                        <TextFormField
                            id="input-bp-systolic"
                            className="col-span-12 md:col-span-2"
                            label={t("physical.examination.bp.systolic")}
                            field={store.bpSystolic}
                            placeholder="120"
                            inputFormatters={[digitsOnlyFormatter()]}
                        />
                        <TextFormField
                            id="input-bp-diastolic"
                            className="col-span-12 md:col-span-2"
                            label={t("physical.examination.bp.diastolic")}
                            field={store.bpDiastolic}
                            placeholder="80"
                            inputFormatters={[digitsOnlyFormatter()]}
                        />
                    </div>
                </FormSectionContent>
            </FormCardSection>

            <FormSectionSeparator />

            <FormCardSection>
                <FormSectionContent className="p-6">
                    <div className="grid grid-cols-12 gap-6">
                        <TextFormField
                            id="input-pallor"
                            className="col-span-12 md:col-span-3"
                            label={t("physical.examination.pallor")}
                            field={store.pallor}
                            placeholder=""

                        />
                        <TextFormField
                            id="input-goiter"
                            className="col-span-12 md:col-span-3"
                            label={t("physical.examination.thyroid")}
                            field={store.goiter}
                            placeholder=""

                        />
                        <TextFormField
                            id="input-cvs"
                            className="col-span-12 md:col-span-3"
                            label={t("physical.examination.cvs")}
                            field={store.cvs}
                            placeholder=""
                        />
                        <TextFormField
                            id="input-breasts"
                            className="col-span-12 md:col-span-3"
                            label={t("physical.examination.breasts")}
                            field={store.breasts}
                            placeholder=""
                        />
                    </div>
                </FormSectionContent>
            </FormCardSection>

            <FormSectionSeparator />

            <FormCardSection>
                <FormSectionContent className="p-6">
                    <div className="grid grid-cols-12 gap-6">
                        <TextFormField
                            id="input-rs"
                            className="col-span-12 md:col-span-6"
                            label={t("physical.examination.rs")}
                            field={store.rs}
                            placeholder=""
                        />
                        <TextFormField
                            id="input-pa"
                            className="col-span-12 md:col-span-6"
                            label={t("physical.examination.pa")}
                            field={store.pa}
                            placeholder="Abdominal findings..."
                        />
                    </div>
                </FormSectionContent>
            </FormCardSection>

            <FormSectionSeparator />

            <FormCardSection>
                <FormSectionContent className="p-6">
                    <div className="grid grid-cols-12 gap-6">
                        <TextFormField
                            id="input-ve-vv"
                            className="col-span-12 md:col-span-6"
                            label={t("physical.examination.ve.vv")}
                            field={store.veVV}
                            placeholder=""
                        />
                        <TextFormField
                            id="input-cervix"
                            className="col-span-12 md:col-span-6"
                            label={t("physical.examination.cervix")}
                            field={store.cervix}
                            placeholder=""
                        />
                    </div>
                </FormSectionContent>
            </FormCardSection>

            <FormCardSection>
                <FormSectionContent className="p-6">
                    <div className="grid grid-cols-12 gap-6">
                        <TextFormField
                            id="input-uterus"
                            className="col-span-12 md:col-span-6"
                            label={t("physical.examination.uterus")}
                            field={store.uterus}
                            placeholder=""
                        />
                        <TextFormField
                            id="input-adnexa"
                            className="col-span-12 md:col-span-6"
                            label={t("physical.examination.adnexa")}
                            field={store.adnexa}
                            placeholder=""
                        />
                    </div>
                </FormSectionContent>
            </FormCardSection>
        </FormCard>
    );
}
