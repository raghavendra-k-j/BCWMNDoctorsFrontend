import React from 'react';
import { useForm } from "react-hook-form";
import { Input } from "@/ui/components/input";
import { Label } from "@/ui/components/label";
import { Field } from "@/ui/components/field";
import Error_Msg from "@/ui/components/Error_Message/Error_Msg";
import { useState } from 'react';
import { Button } from "@/ui/components/button";
import { ArrowRight } from "lucide-react";

function step2() {

    const [showDialog, setShowDialog] = useState(false);
    const [step, setStep] = useState(1);
    const [dialogTitle, setDialogTitle] = useState("Notice");
    const [selectedDoctorId, setSelectedDoctorId] = useState<number | "">("");
    const [selectedSlots, setSelectedSlots] = useState<Record<string, string | null>>({});
    const [dialogMessage, setDialogMessage] = useState("");

    const {
                register,
                handleSubmit,
                setValue,
                watch,
                reset,
                formState: { errors },
            } = useForm<AppointmentForm>({
                mode: "onChange",
                defaultValues: { country: "India" },
    });

    interface PatientDetailsForm {
        hospitalId?: string;
        fullName: string;
        dob: string;
        age: number;
        phone: string;
        whatsapp: string;
        email: string;
        address: string;
        city: string;
        state: string;
        country: string;
        emergencyName: string;
        emergencyPhone: string;
        emergencyRelation: string;
    }

    const onSubmit = (data: PatientDetailsForm) => {
          console.log("Form data:", data);

        if (step === 2) {
          setDialogTitle("Success");
          setDialogMessage("Patient Details saved successfully!");
          setShowDialog(true);

          // Move to step 3 after closing dialog
          setTimeout(() => setStep(3), 500);
        } else if (step === 3) {
          // ✅ Final submission — Navigate to AppointmentsPage with all form data
          const appointmentData = {
            ...data,
            selectedDoctor: selectedDoctor ? selectedDoctor.name : "N/A",
            selectedSlot:
              selectedDoctor && selectedSlots[selectedDoctor.id]
                ? selectedSlots[selectedDoctor.id]
                : "N/A",
            appointmentDate: data.appointmentDate || "N/A",
          };

          console.log("Final appointment data:", appointmentData);

          setDialogTitle("All Set!");
          setDialogMessage("Appointment saved successfully!");
          setShowDialog(true);

          setTimeout(() => {
            navigate("/admin/appointments", { state: { appointment: appointmentData } });
          }, 800);
        }
      };

       const handleReset = () => {
            reset(); // This clears all form fields
        };

  return (
    <div>
        {/* Step 2: Consultation Details */}
                        {step === 2 && (
                          <div className="space-y-4">
                            {/* Consultation Type */}
                            <div className="bg-white rounded-2xl shadow-lg p-6 transition hover:shadow-xl">
                            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                                {/* Hospital ID (optional) */}
                                <Field>
                                    <Label>Hospital ID</Label>
                                    <Input {...register("hospitalId")} placeholder="Enter Hospital ID (Optional)" />
                                </Field>
        
                                {/* Full Name */}
                                <Field>
                                    <Label>Full Name <span className="text-red-500">*</span></Label>
                                    <Input
                                    {...register("fullName", {
                                        required: "Full name is required",
                                        minLength: { value: 4, message: "Name must be at least 4 characters" },
                                        pattern: {
                                        value: /^[A-Za-z ]+$/,
                                        message: "Name should contain alphabets only",
                                        },
                                    })}
                                    placeholder="Enter full name"
                                    />
                                    {errors.fullName && <Error_Msg>{errors.fullName.message}</Error_Msg>}
                                </Field>
        
                                {/* DOB + Age */}
                                <div className="grid grid-cols-2 gap-4">
                                    <Field>
                                    <Label>Date of Birth <span className="text-red-500">*</span></Label>
                                    <Input
                                        type="date"
                                        {...register("dob", {
                                        required: "Date of Birth is required",
                                        })}
                                    />
                                    {errors.dob && <Error_Msg>{errors.dob.message}</Error_Msg>}
                                    </Field>
        
                                    <Field>
                                    <Label>Age</Label>
                                    <Input
                                        type="number"
                                        {...register("age", {
                                        required: "Age is required",
                                        min: { value: 1, message: "Invalid age" },
                                        max: { value: 120, message: "Invalid age" },
                                        })}
                                        placeholder="Auto-calculated"
                                        readOnly
                                    />
                                    {errors.age && <Error_Msg>{errors.age.message}</Error_Msg>}
                                    </Field>
                                </div>
        
                                {/* Phone + Email */}
                                <div className="grid grid-cols-3 gap-4">
                                    <Field>
                                    <Label>Phone <span className="text-red-500">*</span></Label>
                                    <Input
                                        {...register("phone", {
                                        required: "Phone number is required",
                                        pattern: { value: /^[0-9]{10}$/, message: "Must be exactly 10 digits" },
                                        })}
                                        placeholder="Enter phone number"
                                    />
                                    {errors.phone && <Error_Msg>{errors.phone.message}</Error_Msg>}
                                    </Field>
        
                                    <Field>
                                    <Label>Whatsapp number <span className="text-red-500">*</span></Label>
                                    <Input
                                        {...register("whatsapp", {
                                        required: "Whatsapp number is required",
                                        pattern: { value: /^[0-9]{10}$/, message: "Must be exactly 10 digits" },
                                        })}
                                        placeholder="Enter phone number"
                                    />
                                    {errors.whatsapp && <Error_Msg>{errors.whatsapp.message}</Error_Msg>}
                                    </Field>
        
                                    <Field>
                                      <Label>Email <span className="text-red-500">*</span></Label>
                                      <Input
                                          {...register("email", {
                                          required: "Email is required",
                                          pattern: {
                                              value: /^[^@ ]+@[^@ ]+\.[^@ .]{2,}$/,
                                              message: "Invalid email address",
                                          },
                                          })}
                                          placeholder="Enter email address"
                                      />
                                      {errors.email && <Error_Msg>{errors.email.message}</Error_Msg>}
                                    </Field>
                                </div>
        
                                {/* Address */}
                                <Field>
                                    <Label>Address <span className="text-red-500">*</span></Label>
                                    <Input
                                    {...register("address", {
                                        required: "Full address is required",
                                        minLength: { value: 4, message: "Address must be at least 4 characters" },
                                    })}
                                    placeholder="Enter full address"
                                    />
                                    {errors.address && <Error_Msg>{errors.address.message}</Error_Msg>}
                                </Field>
        
                                {/* City / State / Country */}
                                <div className="grid grid-cols-3 gap-4">
                                    <Field>
                                    <Label>City <span className="text-red-500">*</span></Label>
                                    <Input
                                    {...register("city", {
                                        required: "City required",
                                        minLength: { value: 4, message: "city name must at least 4 characters" },
                                        pattern: { value: /^[A-Za-z ]+$/, message: "Only letters allowed" }
                                        },
                                    )}
                                    placeholder="Enter City"
                                    />
                                    {errors.city && <Error_Msg>{errors.city.message}</Error_Msg>}
                                    </Field>
        
                                    <Field>
                                    <Label>State <span className="text-red-500">*</span></Label>
                                    <Input
                                        {...register("state", {
                                        required: "State is required",
                                        pattern: { value: /^[A-Za-z ]+$/, message: "Only letters allowed" },
                                        })}
                                        placeholder="Enter state"
                                    />
                                    {errors.state && <Error_Msg>{errors.state.message}</Error_Msg>}
                                    </Field>
        
                                    <Field>
                                    <Label>Country <span className="text-red-500">*</span></Label>
                                    <Input
                                        {...register("country", {
                                        required: "Country is required",
                                        pattern: { value: /^[A-Za-z ]+$/, message: "Only letters allowed" },
                                        })}
                                        placeholder="Enter country"
                                    />
                                    {errors.country && <Error_Msg>{errors.country.message}</Error_Msg>}
                                    </Field>
                                </div>
        
                                {/* Emergency Contact */}
                                <h3 className="font-semibold mt-6 text-strong">Emergency Contact</h3>
        
                                <div className="grid grid-cols-3 gap-4">
                                    <Field>
                                    <Label>Emergency Contact Name <span className="text-red-500">*</span></Label>
                                    <Input
                                        {...register("emergencyName", {
                                        required: "Emergency name is required",
                                        minLength: { value: 4, message: "Name must be at least 4 characters" },
                                        pattern: {
                                        value: /^[A-Za-z ]+$/,
                                        message: "Name should contain alphabets only",
                                        },
                                    })}
                                        placeholder="Enter emergency name"
                                    />
                                    {errors.emergencyName && (
                                        <Error_Msg>{errors.emergencyName.message}</Error_Msg>
                                    )}
                                    </Field>
        
                                    <Field>
                                    <Label>Emergency Phone <span className="text-red-500">*</span></Label>
                                    <Input
                                        {...register("emergencyPhone", {
                                        required: "Phone number is required",
                                        pattern: { value: /^[0-9]{10}$/, message: "Must be exactly 10 digits" },
                                        })}
                                        placeholder="Enter emergency phone"
                                    />
                                    {errors.emergencyPhone && (
                                        <Error_Msg>{errors.emergencyPhone.message}</Error_Msg>
                                    )}
                                    </Field>
        
                                    <Field>
                                    <Label>Relationship <span className="text-red-500">*</span></Label>
                                    <Input
                                        {...register("emergencyRelation", {
                                        required: "Relationship is required",
                                        minLength: { value: 3, message: "Enter valid relationship" },
                                        })}
                                        placeholder="Enter relationship"
                                    />
                                    {errors.emergencyRelation && (
                                        <Error_Msg>{errors.emergencyRelation.message}</Error_Msg>
                                    )}
                                    </Field>
                                </div>
        
                                {/* Submit */}
                                <div className="flex justify-end mt-6">
                                    <Button type="submit" className="flex items-center gap-2">
                                    Save & Continue
                                    <ArrowRight className="w-4 h-4" />
                                    </Button>
                                    &nbsp;
                                    <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleReset}
                                    className="bg-sky-100">
                                    Reset</Button>
                                </div>
                                </form>
                              </div>
                          </div>
                        )}
    </div>
  );
}

export default step2;
