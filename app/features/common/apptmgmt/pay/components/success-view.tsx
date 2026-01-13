import { CheckCircle2, Gift } from "lucide-react";
import { useTranslation } from "react-i18next";
import { apptBaseNamespace } from "@/i18n/namespaces";

type PaySuccessViewProps = {
    isFree?: boolean;
    isAlreadyPaid?: boolean;
};

/** Success state view - shows when payment is completed or not required */
export function PaySuccessView({ isFree, isAlreadyPaid }: PaySuccessViewProps) {
    const { t } = useTranslation(apptBaseNamespace);

    if (isFree) {
        return (
            <div className="flex flex-col items-center justify-center gap-4 py-8">
                <div className="flex size-16 items-center justify-center rounded-full bg-success/10">
                    <Gift className="size-8 text-success" />
                </div>
                <div className="text-center">
                    <h3 className="text-lg font-semibold text-strong">
                        {t("pay.freeTitle")}
                    </h3>
                    <p className="mt-1 text-sm text-secondary">
                        {t("pay.freeDescription")}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center gap-4 py-8">
            <div className="flex size-16 items-center justify-center rounded-full bg-success/10">
                <CheckCircle2 className="size-8 text-success" />
            </div>
            <div className="text-center">
                <h3 className="text-lg font-semibold text-strong">
                    {isAlreadyPaid ? t("pay.alreadyPaidTitle") : t("pay.successTitle")}
                </h3>
                <p className="mt-1 text-sm text-secondary">
                    {isAlreadyPaid ? t("pay.alreadyPaidDescription") : t("pay.successDescription")}
                </p>
            </div>
        </div>
    );
}
