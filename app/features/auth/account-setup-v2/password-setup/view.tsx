import { Button } from "@/ui/components/button";
import { PasswordFormField } from "@/ui/components/password-field/password-form-field";
import { ArrowRight, KeyRound } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { motion } from "motion/react";
import { useAccountSetupV2Store } from "../context";
import {
    AuthFormCard,
    AuthFormHeader,
} from "../../components/auth-page-container";


//#region Password Setup Step View
export function PasswordSetupStepView() {
    const store = useAccountSetupV2Store();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await store.submitPassword();
    };

    return (
        <AuthFormCard>
            <AuthFormHeader
                icon={
                    <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    >
                        <KeyRound className="size-6 text-primary-600" />
                    </motion.div>
                }
                title="Create Your Password"
                description="Set a strong password for your account. You'll use this to log in."
            />

            <form onSubmit={handleSubmit} className="space-y-6 mt-6">
                <div className="space-y-4">
                    <PasswordFormField
                        id="input-new-password-v2"
                        label="Password"
                        placeholder="Enter your password"
                        field={store.newPasswordField}
                        required
                    />

                    <PasswordFormField
                        id="input-confirm-password-v2"
                        label="Confirm Password"
                        placeholder="Re-enter your password"
                        field={store.confirmPasswordField}
                        required
                    />
                </div>

                {/* Password Requirements Hint */}
                <div className="p-3 bg-neutral-50 rounded-lg border border-neutral-200">
                    <p className="text-xs font-medium text-secondary mb-2">Password must contain:</p>
                    <ul className="text-xs text-muted-foreground space-y-1">
                        <li className="flex items-center gap-1.5">
                            <span className="size-1 bg-neutral-400 rounded-full shrink-0" />
                            At least 8 characters
                        </li>
                        <li className="flex items-center gap-1.5">
                            <span className="size-1 bg-neutral-400 rounded-full shrink-0" />
                            One uppercase letter
                        </li>
                        <li className="flex items-center gap-1.5">
                            <span className="size-1 bg-neutral-400 rounded-full shrink-0" />
                            One lowercase letter
                        </li>
                        <li className="flex items-center gap-1.5">
                            <span className="size-1 bg-neutral-400 rounded-full shrink-0" />
                            One number
                        </li>
                        <li className="flex items-center gap-1.5">
                            <span className="size-1 bg-neutral-400 rounded-full shrink-0" />
                            One special character
                        </li>
                    </ul>
                </div>

                <Observer>
                    {() => (
                        <Button
                            type="submit"
                            size="lg"
                            className="w-full"
                            loading={store.isSettingPassword}
                            disabled={store.isSettingPassword}
                        >
                            Set Password
                            {!store.isSettingPassword && <ArrowRight className="size-4 ml-1" />}
                        </Button>
                    )}
                </Observer>
            </form>
        </AuthFormCard>
    );
}
//#endregion
