import { Button } from "@/ui/components/button";
import { PhoneFormField } from "@/ui/components/phone-field";
import { DataStatus } from "@/ui/utils/data-state";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { AuthPageError } from "../../components/auth-container";
import { AuthPageLoader } from "../../components/auth-page-components";
import { useOnboardingStore } from "../store";
import { PhoneVerificationContext, PhoneVerificationStore, usePhoneVerificationStore } from "./store";
import type { PhoneOtpChannel } from "@/domain/common/models/phone-otp-channel";

//#region PhoneVerificationView
export function PhoneVerificationView() {
    const parentStore = useOnboardingStore();
    const store = useMemo(() => new PhoneVerificationStore({ parentStore }), [parentStore]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <PhoneVerificationContext.Provider value={store}>
            <Observer>
                {() => {
                    const state = store.initDataState;
                    switch (state.state) {
                        case DataStatus.INIT:
                        case DataStatus.LOADING:
                            return (<AuthPageLoader />);
                        case DataStatus.ERROR: {
                            return (<AuthPageError
                                appError={state.error}
                                onRetry={() => store.loadInitData()}
                            />);
                        }
                        case DataStatus.LOADED: {
                            if (store.step === "OTP_INPUT") {
                                return (<OtpView />);
                            }
                            else {
                                return (<InitView />);
                            }
                        }
                        default:
                            return null;
                    }
                }}
            </Observer>
        </PhoneVerificationContext.Provider>
    );
}
//#endregion


//#region InitView
function InitView() {
    const store = usePhoneVerificationStore();
    const { t } = store;
    return (
        <div>
            <PhoneFormField
                label={t("fields.phone.label")}
                field={store.phoneField}
            />

            {/* Default Channel is Provided or Only One Channel is Available */}
            {store.isSingleChannel && (<SinglePreferedChannelView />)}

            {/* Default Channel is Not Provided and Multiple Channels are Available */}
            {!store.isSingleChannel && (<MultipleChannelsView />)}
        </div>
    );
}
//#endregion


//#region SinglePreferedChannelView
/** 
 * Shows when there's a default/preferred channel or only one channel available.
 * Primary button sends via default channel, secondary links for alternatives.
 */
function SinglePreferedChannelView() {
    const store = usePhoneVerificationStore();
    const { t } = store;
    const initData = store.initData;

    // Default channel is either explicitly set or the only available channel
    const defaultChannel = initData.defaultPhoneOtpChannel || initData.phoneOtpChannels[0];
    const otherChannels = initData.phoneOtpChannels.filter(
        (channel) => channel.value !== defaultChannel.value
    );

    return (
        <Observer>
            {() => (
                <div className="flex flex-col gap-4 mt-6">
                    {/* Primary Action - Send via default channel */}
                    <Button
                        onClick={() => store.sendOtp({ phoneOtpChannel: defaultChannel })}
                        loading={store.sendOtpState.isLoading}
                        disabled={store.sendOtpState.isLoading}
                    >
                        {t("actions.sendCode", { channel: defaultChannel.label })}
                    </Button>
                    {/* Secondary Actions - Alternative channels */}
                    {otherChannels.length > 0 && (
                        <div className="flex flex-col items-center gap-2">
                            {otherChannels.map((channel) => (
                                <Button
                                    key={channel.value}
                                    variant="link"
                                    onClick={() => store.sendOtp({ phoneOtpChannel: channel })}
                                    disabled={store.sendOtpState.isLoading}
                                >
                                    {t("actions.orSendCodeVia", { channel: channel.label })}
                                </Button>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </Observer>
    );
}
//#endregion


//#region MultipleChannelsView
/**
 * Shows when multiple channels are available with no default preference.
 * All channels are displayed as equal primary action buttons.
 */
function MultipleChannelsView() {
    const store = usePhoneVerificationStore();
    const { t } = store;
    const initData = store.initData;

    return (
        <Observer>
            {() => (
                <div className="flex flex-col gap-3 mt-6">
                    {initData.phoneOtpChannels.map((channel) => (
                        <Button
                            key={channel.value}
                            onClick={() => store.sendOtp({ phoneOtpChannel: channel })}
                            loading={store.sendOtpState.isLoading}
                            disabled={store.sendOtpState.isLoading}
                        >
                            {t("actions.sendCodeVia", { channel: channel.label })}
                        </Button>
                    ))}
                </div>
            )}
        </Observer>
    );
}
//#endregion






//#region OtpView
function OtpView() {
    return (
        <div>
            <h1>OTP Input View</h1>
        </div>
    );
}
//#endregion