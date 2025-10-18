import React from "react";
import { Button } from "@/ui/components/button";
import { Field } from "@/ui/components/field";
import { Label } from "@/ui/components/label";
import { Input } from "@/ui/components/input";
import Error_Msg from "@/ui/components/Error_Message/Error_Msg";
import type { UseFormRegister, UseFormHandleSubmit, FieldErrors } from "react-hook-form";
import { ArrowRight } from "lucide-react";
import type { AppointmentForm } from "./patient-selection";

export interface Step4FormValues {
  paymentMode: string;
  totalAmount: number;
  paymentStatus?: string;
}

type Step4Props = {
  register: UseFormRegister<AppointmentForm>;
  errors: FieldErrors<AppointmentForm>;
  handleSubmit: UseFormHandleSubmit<AppointmentForm>;
  onSubmit: (data: AppointmentForm) => void;
};

/**
 * Step4Payment
 * - Handles payment details
 * - Validates payment mode & total amount
 */
export default function Step4Payment({ register, errors, handleSubmit, onSubmit }: Step4Props) {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        
        {/* Payment Mode */}
        <Field>
          <Label>
            Payment Mode <span className="text-red-500">*</span>
          </Label>
          <select
            {...register("paymentMode", { required: "Select payment mode" })}
            className="border border-gray-300 rounded-md w-full p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            defaultValue=""
          >
            <option value="">Select Mode</option>
            <option value="Cash">Cash</option>
            <option value="Card">Card</option>
            <option value="UPI">UPI</option>
          </select>
          {errors.paymentMode && <Error_Msg>{errors.paymentMode.message}</Error_Msg>}
        </Field>

        {/* Total Amount */}
        <Field>
          <Label>
            Total Amount (₹) <span className="text-red-500">*</span>
          </Label>
          <Input
            type="number"
            {...register("totalAmount", {
              required: "Enter total amount",
              valueAsNumber: true,
              min: { value: 0, message: "Amount must be non-negative" },
            })}
            placeholder="Enter amount"
          />
          {errors.totalAmount && <Error_Msg>{errors.totalAmount.message}</Error_Msg>}
        </Field>

        {/* Payment Status */}
        <Field>
          <Label>Payment Status</Label>
          <select
            {...register("paymentStatus")}
            className="border border-gray-300 rounded-md w-full p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            defaultValue="Pending"
          >
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
          </select>
        </Field>

        {/* Submit Button */}
        <div className="flex justify-end mt-6">
          <Button type="submit" className="flex items-center gap-2">
            Save & Continue
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
