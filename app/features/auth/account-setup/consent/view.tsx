import { authNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { DataStatus } from "@/ui/utils/data-state";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { AuthMainContainer, AuthPageError, AuthPageLoader } from "../../components/auth-page-components";
import { useAccountSetupStore } from "../context";
import { ConsentContext, ConsentStore, useConsentStore } from "./store";

//#region Consent Step View
export function ConsentStepView() {
    const accountSetupStore = useAccountSetupStore();
    const { t } = useTranslation([authNamespace]);
    const store = useMemo(() => new ConsentStore({
        accountSetupStore: accountSetupStore,
        t: t,
    }), [accountSetupStore]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <AuthMainContainer className="p-0 xl:p-0">
            <ConsentContext.Provider value={store}>
                <Observer>
                    {() => {
                        const initDataState = store.initDataState;
                        switch (initDataState.state) {
                            case DataStatus.INIT:
                            case DataStatus.LOADING:
                                return <AuthPageLoader />;
                            case DataStatus.ERROR: {
                                const appError = initDataState.error;
                                return (
                                    <AuthPageError
                                        appError={appError}
                                        onRetry={() => store.loadConsentDocument()}
                                    />
                                );
                            }
                            case DataStatus.LOADED:
                                return <ConsentContentView />;
                            default:
                                return null;
                        }
                    }}
                </Observer>
            </ConsentContext.Provider>
        </AuthMainContainer>
    );
}
//#endregion


//#region Consent Content View
function ConsentContentView() {
    const store = useConsentStore();

    return (
        <Observer>
            {() => {
                return (
                    <div className="flex flex-col h-full max-h-full overflow-hidden">
                        <ConsentHeader title={store.consentDocument.title} />
                        <ConsentBody content={store.consentDocument.content} />
                        <ConsentFooter
                            isSubmitting={store.isSubmitting}
                            onSubmit={() => store.submitConsent()}
                        />
                    </div>
                );
            }}
        </Observer>
    );
}
//#endregion


//#region Consent Body
function ConsentBody({ content }: { content: string }) {
    return (
        <div className="flex-1 min-h-0 overflow-y-auto">
            <div
                className="px-6 py-4 xl:px-8 prose prose-sm max-w-none
                    prose-headings:font-semibold prose-headings:tracking-tight
                    prose-h1:text-xl prose-h1:mt-6 prose-h1:mb-3
                    prose-h2:text-lg prose-h2:mt-5 prose-h2:mb-2
                    prose-h3:text-base prose-h3:mt-4 prose-h3:mb-2
                    prose-p:text-sm prose-p:leading-relaxed prose-p:my-2
                    prose-ul:my-2 prose-ol:my-2 prose-li:my-0.5
                    first:prose-headings:mt-0"
                dangerouslySetInnerHTML={{ __html: content }}
            />
        </div>
    );
}
//#endregion


//#region Consent Header
function ConsentHeader({ title }: { title: string }) {
    return (
        <div className="shrink-0 border-b border-neutral-100">
            <div className="px-6 py-4 xl:px-8">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-primary-100 rounded-xl">
                        <ShieldCheck className="size-6 text-primary-600" />
                    </div>
                    <div>
                        <h1 className="text-xl lg:text-2xl font-bold tracking-tight">
                            {title}
                        </h1>
                    </div>
                </div>
            </div>
        </div>
    );
}
//#endregion


//#region Consent Footer
interface ConsentFooterProps {
    isSubmitting: boolean;
    onSubmit: () => void;
}

function ConsentFooter({ isSubmitting, onSubmit }: ConsentFooterProps) {
    const { t } = useTranslation(authNamespace);

    return (
        <div className="shrink-0 border-t border-neutral-100">
            <div className="px-6 py-4 xl:px-8 flex justify-center lg:justify-end">
                <Button
                    size="lg"
                    className="w-full lg:w-auto lg:min-w-64"
                    loading={isSubmitting}
                    onClick={onSubmit}
                >
                    {isSubmitting ? t("consent.actionAccepting") : t("consent.actionAccept")}
                    {!isSubmitting && <ArrowRight className="size-4" />}
                </Button>
            </div>
        </div>
    );
}
//#endregion
