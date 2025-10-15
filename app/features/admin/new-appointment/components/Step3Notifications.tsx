import React from "react";
import { Button } from "@/ui/components/button";
import { Field } from "@/ui/components/field";
import { Label } from "@/ui/components/label";
import Error_Msg from "@/ui/components/Error_Message/Error_Msg";
import type { UseFormRegister, UseFormHandleSubmit, FieldErrors, UseFormWatch } from "react-hook-form";
import { ArrowRight } from "lucide-react";

export interface Step3FormValues {
  consultationType?: string;
  reason?: string;
  notifications?: string[];
}

type Step3Props = {
  register: UseFormRegister<any>;
  errors: FieldErrors<any>;
  handleSubmit: UseFormHandleSubmit<any>;
  onSubmit: () => void;
  watch: UseFormWatch<any>; // 👈 add this prop
};

export default function Step3Notifications({ register, errors, handleSubmit, onSubmit, watch }: Step3Props) {
  const selectedNotifications = watch("notifications") || [];

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl shadow-lg p-6 transition hover:shadow-xl">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Consultation Type */}
          <Field>
            <Label>
              Consultation Type <span className="text-red-500">*</span>
            </Label>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value="Gynae"
                  {...register("consultationType", { required: "Please select a consultation type" })}
                />
                <span>Gynae</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value="Obstetrics"
                  {...register("consultationType", { required: "Please select a consultation type" })}
                />
                <span>Obstetrics</span>
              </label>
            </div>
            {typeof errors.consultationType?.message === "string" && (
              <Error_Msg>{errors.consultationType.message}</Error_Msg>
            )}
          </Field>

          {/* Reason for Visit */}
          <Field>
            <Label>
              Reason for Visit <span className="text-red-500">*</span>
            </Label>
            <textarea
              {...register("reason", {
                required: "Please enter a reason for visit",
                minLength: { value: 10, message: "Reason must be at least 10 characters long" },
              })}
              placeholder="Describe reason for visit..."
              className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={4}
            />
            {typeof errors.reason?.message === "string" && (
              <Error_Msg>{errors.reason.message}</Error_Msg>
            )}
            {/* {errors.reason && <Error_Msg>{errors.reason.message}</Error_Msg>} */}
          </Field>

          {/* Notifications */}
          <Field>
            <Label>
              Notifications <span className="text-red-500">*</span>
            </Label>
            <div className="flex flex-row gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" value="Email" {...register("notifications")} />
                <span>Email</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" value="SMS" {...register("notifications")} />
                <span>SMS</span>
              </label>
            </div>

            {/* Manual validation message */}
            {/* {selectedNotifications.length === 0 && errors.notifications && (
              <Error_Msg>{errors.notifications.message || "Please select at least one notification method"}</Error_Msg>
            )} */}
            {typeof errors.notifications?.message === "string" && 
              selectedNotifications.length === 0 && errors.notifications &&
            (
              <Error_Msg>{errors.notifications.message}</Error_Msg>
            )}
          </Field>

          <div className="flex justify-end mt-4">
            <Button type="submit" className="flex items-center gap-2">
              Save & Continue
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
