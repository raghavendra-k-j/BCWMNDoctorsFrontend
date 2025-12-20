import { makeObservable, observable, action } from "mobx";
import { createContext, useContext } from "react";

export type DeliveryMethod = "EMAIL" | "SMS" | "WHATSAPP";
export type FlowStep = "IDENTIFIER_INPUT" | "METHOD_SELECTION" | "OTP_INPUT" | "RESET_PASSWORD" | "SUCCESS";

export class ForgotPasswordStore {
    step: FlowStep = "IDENTIFIER_INPUT";
    identifier: string = "";
    isMobile: boolean = false;
    deliveryMethod: DeliveryMethod | null = null;
    otpValue: string = "";
    newPassword: string = "";
    confirmPassword: string = "";
    isLoading: boolean = false;

    constructor() {
        makeObservable(this, {
            step: observable,
            identifier: observable,
            isMobile: observable,
            deliveryMethod: observable,
            otpValue: observable,
            newPassword: observable,
            confirmPassword: observable,
            isLoading: observable,
            
            setIdentifier: action,
            setOtpValue: action,
            setNewPassword: action,
            setConfirmPassword: action,
            submitIdentifier: action,
            selectMethod: action,
            sendCode: action,
            verifyOtp: action,
            submitNewPassword: action,
            reset: action,
            changeIdentifier: action
        });
    }

    setIdentifier(value: string) { this.identifier = value; }
    setOtpValue(value: string) { this.otpValue = value; }
    setNewPassword(value: string) { this.newPassword = value; }
    setConfirmPassword(value: string) { this.confirmPassword = value; }

    async submitIdentifier() {
        if (!this.identifier) return;
        this.isLoading = true;
        const isNum = /^[0-9+\-\s]+$/.test(this.identifier);
        await new Promise(resolve => setTimeout(resolve, 500));
        this.isMobile = isNum;

        if (this.isMobile) {
            this.step = "METHOD_SELECTION";
            this.isLoading = false;
        } else {
            this.deliveryMethod = "EMAIL";
            await this.sendCode();
        }
    }

    async selectMethod(method: "SMS" | "WHATSAPP") {
        this.deliveryMethod = method;
        await this.sendCode();
    }

    async sendCode() {
        this.isLoading = true;
        await new Promise(resolve => setTimeout(resolve, 1000));
        this.step = "OTP_INPUT";
        this.isLoading = false;
    }

    async verifyOtp() {
        this.isLoading = true;
        await new Promise(resolve => setTimeout(resolve, 1000));
        this.isLoading = false;
        this.step = "RESET_PASSWORD";
    }

    async submitNewPassword() {
        this.isLoading = true;
        await new Promise(resolve => setTimeout(resolve, 1000));
        this.isLoading = false;
        this.step = "SUCCESS";
    }

    changeIdentifier() {
        this.step = "IDENTIFIER_INPUT";
        this.otpValue = "";
        this.deliveryMethod = null;
        this.newPassword = "";
        this.confirmPassword = "";
    }

    reset() {
        this.step = "IDENTIFIER_INPUT";
        this.identifier = "";
        this.otpValue = "";
        this.newPassword = "";
        this.confirmPassword = "";
        this.deliveryMethod = null;
        this.isMobile = false;
    }
}

export const ForgotPasswordContext = createContext<ForgotPasswordStore | null>(null);

export const useForgotPasswordStore = () => {
    const store = useContext(ForgotPasswordContext);
    if (!store) {
        throw new Error("useForgotPasswordStore must be used within ForgotPasswordContext");
    }
    return store;
};
