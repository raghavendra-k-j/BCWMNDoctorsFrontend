import React from "react";
import { Button } from "@/ui/components/button";
import { Field } from "@/ui/components/field";
import { Label } from "@/ui/components/label";
import { Input } from "@/ui/components/input";
import Error_Msg from "@/ui/components/Error_Message/Error_Msg";
import { ArrowRight } from "lucide-react";
import type { UseFormRegister, FieldErrors, UseFormHandleSubmit } from "react-hook-form";
// import AppointmentForm from "../types/AppointmentForm";
import type { AppointmentForm } from "./patient-selection";

export interface Step2FormValues {
  firstName: string;
  lastName: string;
  age: number;
  gender: string;
  address: string;
}

type Step2Props = {
  register: UseFormRegister<AppointmentForm>;
  errors: FieldErrors<AppointmentForm>;
  handleSubmit: UseFormHandleSubmit<AppointmentForm>;
  onSubmit: () => void;
};

/**
 * Step2PatientDetails
 * - Collects patient personal information
 * - Validates required fields
 */
export default function Step2PatientDetails({
  register,
  errors,
  handleSubmit,
  onSubmit,
}: Step2Props) {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 transition hover:shadow-xl">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* First Name */}
        <Field>
          <Label>
            First Name <span className="text-red-500">*</span>
          </Label>
          <Input
            type="text"
            placeholder="Enter first name"
            {...register("firstName", {
              required: "First name is required",
              pattern: {
                value: /^[A-Za-z ]+$/,
                message: "Only alphabets are allowed",
              },
            })}
          />
          {typeof errors.firstName?.message === "string" && (
            <Error_Msg>{errors.firstName.message}</Error_Msg>
          )}
        </Field>

        {/* Last Name */}
        <Field>
          <Label>
            Last Name <span className="text-red-500">*</span>
          </Label>
          <Input
            type="text"
            placeholder="Enter last name"
            {...register("lastName", {
              required: "Last name is required",
              pattern: {
                value: /^[A-Za-z ]+$/,
                message: "Only alphabets are allowed",
              },
            })}
          />
          {typeof errors.lastName?.message === "string" && (
            <Error_Msg>{errors.lastName.message}</Error_Msg>
          )}
        </Field>

        {/* Age */}
        <Field>
          <Label>
            Age <span className="text-red-500">*</span>
          </Label>
          <Input
            type="number"
            placeholder="Enter age"
            {...register("age", {
              required: "Age is required",
              valueAsNumber: true,
              min: { value: 1, message: "Enter a valid age" },
              max: { value: 120, message: "Enter a valid age" },
            })}
          />
          {typeof errors.age?.message === "string" && (
            <Error_Msg>{errors.age.message}</Error_Msg>
          )}
        </Field>

        {/* Gender */}
        <Field>
          <Label>
            Gender <span className="text-red-500">*</span>
          </Label>
          <div className="flex items-center gap-6">
            {["Male", "Female", "Other"].map((g) => (
              <label key={g} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value={g}
                  {...register("gender", { required: "Please select gender" })}
                />
                <span>{g}</span>
              </label>
            ))}
          </div>
          {typeof errors.gender?.message === "string" && (
            <Error_Msg>{errors.gender.message}</Error_Msg>
          )}
        </Field>

        {/* Address */}
        <Field>
          <Label>
            Address <span className="text-red-500">*</span>
          </Label>
          <textarea
            placeholder="Enter full address"
            className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={3}
            {...register("address", {
              required: "Address is required",
              minLength: {
                value: 5,
                message: "Address must be at least 5 characters long",
              },
            })}
          />
          {typeof errors.address?.message === "string" && (
            <Error_Msg>{errors.address.message}</Error_Msg>
          )}
        </Field>

        {/* Continue Button */}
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
