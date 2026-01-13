import { CreditCard, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button/button";
import { useApptPayStore } from "../context";
import { Observer } from "mobx-react-lite";
import { ApptPayPageState } from "../models";

/** Formats amount as Indian Rupees */
function formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2
    }).format(value);
}

/** Ready state view - shows pay button or processing indicator */
export function PayReadyView() {
    const { t } = useTranslation(apptBaseNamespace);
    const store = useApptPayStore();

    const handlePay = () => {
        store.initiatePayment();
    };

    return (
        <div className="flex flex-col items-center justify-center gap-4 py-8">
            <div className="flex size-16 items-center justify-center rounded-full bg-primary/10">
                <CreditCard className="size-8 text-primary" />
            </div>
            <div className="text-center">
                <h3 className="text-lg font-semibold text-strong">
                    {t("pay.readyTitle")}
                </h3>
                <Observer>
                    {() => (
                        <p className="mt-1 text-2xl font-bold text-primary">
                            {formatCurrency(store.totalAmount)}
                        </p>
                    )}
                </Observer>
            </div>
            <Observer>
                {() => (
                    <Button
                        onClick={handlePay}
                        disabled={store.pageState === ApptPayPageState.PROCESSING}
                        size="lg"
                        className="min-w-[160px]"
                    >
                        {store.pageState === ApptPayPageState.PROCESSING ? (
                            <>
                                <Loader2 className="size-4 animate-spin" />
                                {t("pay.processingTitle")}
                            </>
                        ) : (
                            <>
                                <CreditCard className="size-4" />
                                {t("pay.actions.pay")}
                            </>
                        )}
                    </Button>
                )}
            </Observer>
        </div>
    );
}
