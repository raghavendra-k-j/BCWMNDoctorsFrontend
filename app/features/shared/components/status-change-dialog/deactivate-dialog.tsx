import { AppError } from "@/core/error/app-error";
import type { ResEither } from "@/core/utils/res-either";
import { CANCEL_REASON_MAX_LENGTH, CANCEL_REASON_MIN_LENGTH } from "@/domain/common/const/consulation-const";
import { adminNamespace, commonNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/ui/components/dialog";
import {
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldLabel,
    FieldReqMark,
} from "@/ui/components/field";
import { Textarea } from "@/ui/components/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { z } from "zod";

export type DeactivateDialogProps = {
    title: ReactNode;
    description: ReactNode;
    onConfirm: (reason: string) => Promise<ResEither<AppError, void>>;
    onCancel: () => void;
    successMessage: ReactNode;
};

export function DeactivateDialog({
    title,
    description,
    onConfirm,
    onCancel,
    successMessage,
}: DeactivateDialogProps) {
    const { t } = useTranslation([commonNamespace, adminNamespace]);

    const formSchema = z.object({
        reason: z
            .string()
            .min(
                CANCEL_REASON_MIN_LENGTH,
                t("deactivate_reason_too_short", { min: CANCEL_REASON_MIN_LENGTH })
            )
            .max(
                CANCEL_REASON_MAX_LENGTH,
                t("deactivate_reason_too_long", { max: CANCEL_REASON_MAX_LENGTH })
            )
            .refine((val) => val.trim().length > 0, {
                message: t("deactivate_reason_required"),
            }),
    });

    type FormValues = z.infer<typeof formSchema>;

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            reason: "",
        },
        mode: "onBlur",
    });

    const onSubmit = async (data: FormValues) => {
        try {
            await onConfirm(data.reason);
            toast.success(successMessage);
            onCancel();
        } catch (err) {
            const appError = AppError.fromAny(err);
            toast.error(appError.message, { description: appError.description });
        }
    };

    return (
        <Dialog open={true} onOpenChange={(isOpen) => !isOpen && onCancel()}>
            <DialogContent>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <DialogHeader>
                        <DialogTitle>{title}</DialogTitle>
                        <DialogDescription>{description}</DialogDescription>
                    </DialogHeader>

                    <div className="my-4">
                        <Field
                            data-invalid={!!errors.reason}
                            data-disabled={isSubmitting}
                            orientation="vertical"
                        >
                            <FieldLabel htmlFor="reason">
                                {t("deactivate_reason_label")}
                                <FieldReqMark />
                            </FieldLabel>

                            <FieldContent>
                                <FieldDescription>
                                    {t("deactivate_reason_description")}
                                </FieldDescription>

                                <Textarea
                                    id="reason"
                                    rows={3}
                                    placeholder={t("deactivate_reason_placeholder")}
                                    aria-invalid={errors.reason ? "true" : "false"}
                                    disabled={isSubmitting}
                                    {...register("reason")}
                                />
                                <FieldError errors={errors.reason ? [errors.reason] : []} />
                            </FieldContent>
                        </Field>
                    </div>

                    {/* Footer */}
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onCancel}
                            disabled={isSubmitting}
                        >
                            {t("cancel", { ns: commonNamespace })}
                        </Button>
                        <Button
                            type="submit"
                            loading={isSubmitting}
                            variant="destructive"
                            disabled={isSubmitting}
                        >
                            {t("deactivate", { ns: commonNamespace })}
                        </Button>
                    </DialogFooter>

                </form>
            </DialogContent>
        </Dialog>
    );
}
