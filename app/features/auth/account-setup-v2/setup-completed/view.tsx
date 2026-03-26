import { Button } from "@/ui/components/button";
import { CircleCheckBig, LogIn } from "lucide-react";
import { motion } from "motion/react";
import { useAccountSetupV2Store } from "../context";
import {
    AuthFormCard,
    AuthFormHeader,
} from "../../components/auth-page-container";


//#region Setup Completed View
export function SetupCompletedStepView() {
    const store = useAccountSetupV2Store();

    return (
        <AuthFormCard>
            <div className="text-center py-4">
                <motion.div
                    className="mx-auto mb-6 p-4 bg-green-50 rounded-full w-fit border border-green-100"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 20 }}
                >
                    <CircleCheckBig className="size-10 text-green-600" />
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <h2 className="text-xl font-bold tracking-tight text-default mb-2">
                        Account Setup Complete!
                    </h2>
                    <p className="text-sm text-secondary max-w-sm mx-auto">
                        Your account has been set up successfully. You can now log in with your credentials.
                    </p>
                </motion.div>

                <motion.div
                    className="mt-8"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                >
                    <Button
                        type="button"
                        size="lg"
                        className="w-full"
                        onClick={() => store.goToLogin()}
                    >
                        <LogIn className="size-4 mr-1" />
                        Go to Login
                    </Button>
                </motion.div>
            </div>
        </AuthFormCard>
    );
}
//#endregion
