
import { usegyaneStore } from "../context";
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

export function ExaminationPage() {
    const store = usegyaneStore();

    return (
        <FormCard>
            <FormCardSection>
                <FormSectionHeader>
                    <FormSectionTitle>Physical Examinations</FormSectionTitle>
                </FormSectionHeader>
                <FormSectionContent className="p-6">
                    <div className="grid grid-cols-12 gap-6">
                        <TextFormField
                            id="input-height"
                            className="col-span-12 md:col-span-2"
                            label="HEIGHT (CM)"
                            field={store.height}
                            placeholder="165"
                            inputFormatters={[decimalNumberFormatter()]}
                        />
                        <TextFormField
                            id="input-weight"
                            className="col-span-12 md:col-span-2"
                            label="WEIGHT (KG)"
                            field={store.weight}
                            inputFormatters={[decimalNumberFormatter()]}
                            placeholder="e.g. 60"
                        />
                        <TextFormField
                            id="input-bmi"
                            className="col-span-12 md:col-span-2"
                            label="BMI"
                            field={store.bmi}
                            readOnly
                            placeholder="-"
                            disabled

                        />
                        <TextFormField
                            id="input-pulse"
                            className="col-span-12 md:col-span-2"
                            label="PULSE (/MIN)"

                            field={store.pulse}
                            placeholder="e.g. 72"
                            inputFormatters={[digitsOnlyFormatter()]}
                        />
                        <TextFormField
                            id="input-bp-systolic"
                            className="col-span-12 md:col-span-2"
                            label="BP SYSTOLIC (MMHg)"
                            field={store.bpSystolic}
                            placeholder="120"
                            inputFormatters={[digitsOnlyFormatter()]}
                        />
                        <TextFormField
                            id="input-bp-diastolic"
                            className="col-span-12 md:col-span-2"
                            label="BP DIASTOLIC (MMHg)"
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
                            label="PALLOR"
                            field={store.pallor}
                            placeholder=""

                        />
                        <TextFormField
                            id="input-goiter"
                            className="col-span-12 md:col-span-3"
                            label="THYROID"
                            field={store.goiter}
                            placeholder=""

                        />
                        <TextFormField
                            id="input-cvs"
                            className="col-span-12 md:col-span-3"
                            label="CVS"
                            field={store.cvs}
                            placeholder=""
                        />
                        <TextFormField
                            id="input-breasts"
                            className="col-span-12 md:col-span-3"
                            label="BREASTS"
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
                            label="RS (RESPIRATORY SYSTEM)"
                            field={store.rs}
                            placeholder=""
                        />
                        <TextFormField
                            id="input-pa"
                            className="col-span-12 md:col-span-6"
                            label="P/A (PER ABDOMEN)"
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
                            label="VE: V&V (VAGINA & VULVA)"
                            field={store.veVV}
                            placeholder=""
                        />
                        <TextFormField
                            id="input-cervix"
                            className="col-span-12 md:col-span-6"
                            label="CERVIX"
                            field={store.cervix}
                            placeholder=""
                        />
                    </div>
                </FormSectionContent>
            </FormCardSection>

            {/* <FormSectionSeparator /> */}

            <FormCardSection>
                <FormSectionContent className="p-6">
                    <div className="grid grid-cols-12 gap-6">
                        <TextFormField
                            id="input-uterus"
                            className="col-span-12 md:col-span-6"
                            label="UTERUS"
                            field={store.uterus}
                            placeholder=""
                        />
                        <TextFormField
                            id="input-adnexa"
                            className="col-span-12 md:col-span-6"
                            label="ADNEXA"
                            field={store.adnexa}
                            placeholder=""
                        />
                    </div>
                </FormSectionContent>
            </FormCardSection>
        </FormCard>
    );
}
