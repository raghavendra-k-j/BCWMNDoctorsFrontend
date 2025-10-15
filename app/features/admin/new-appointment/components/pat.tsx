import React from "react";
import { Button } from "@/ui/components/button";
import { Avatar } from "@/ui/components/avatar";
import { Search, User, Plus, Phone, ArrowRight, Check, DivideCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { Input } from "@/ui/components/input";
import { Label } from "@/ui/components/label";
import { Field } from "@/ui/components/field";
import Error_Msg from "@/ui/components/Error_Message/Error_Msg";
import { doctors } from "./doctors";
import { useState } from "react";
import ReactDOM from "react-dom";
import type { Doctor } from "./doctors";
import DialogBox from "@/ui/components/dialog_box/DialogBox";
import { useNavigate } from "react-router-dom";

// Doctor type definition

interface Patient {
  id: string;
  name: string;
  phone: string;
  email: string;
  dateOfBirth: string;
}

interface PatientSelectionProps {
  onNext: (patient: Patient) => void;
}

interface PaymentForm {
  paymentMode: string;
  totalAmount: number;
  paymentStatus: string;
}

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


interface HandleThirdForm {
  consultationType: string;
  reason: string;
  notifications?: string[]; // optional array
  appointmentDate?: string; // optional if you’ll use it later
}



// Remove unused AppointmentDetails component
export function PatientSelection({ onNext }: PatientSelectionProps) {
    const [mode, setMode] = React.useState<'appoinmentdetails'>('appoinmentdetails');
    // Doctor selection state (moved from AppointmentDetails)
    // const [selectedSlot, setSelectedSlot] = useState(null);

    const [selectedDoctorId, setSelectedDoctorId] = useState<number | "">("");
    // const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
    const [selectedSlots, setSelectedSlots] = useState<Record<string, string | null>>({});
    const selectedDoctor = doctors.find((doc) => doc.id === selectedDoctorId);
    const [step, setStep] = useState(1);

    const [filteredDay, setFilteredDay] = useState<string>("");
    const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);

    const [showDialog, setShowDialog] = useState(false);
    const [dialogMessage, setDialogMessage] = useState("");
    const [dialogTitle, setDialogTitle] = useState("Notice");
    const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);

    const navigate = useNavigate();
    const handleReset = () => {
        reset(); // This clears all form fields
    };

    React.useEffect(() => {
        if (filteredDay) {
          const availableDocs = doctors.filter((doc) => doc.slots[filteredDay]);
          setFilteredDoctors(availableDocs);
        } else {
          setFilteredDoctors([]);
        }
      }, [filteredDay]);

      interface AppointmentForm extends PatientDetailsForm, HandleThirdForm, PaymentForm {}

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
    
        const dob = watch("dob");
        React.useEffect(() => {
            if (dob) {
                const birthDate = new Date(dob);
                const age = new Date().getFullYear() - birthDate.getFullYear();
                setValue("age", age);
            }
        }, [dob, setValue]);

        const onSubmit = (data: PatientDetailsForm & HandleThirdForm) => {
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

      const handlePaymentSubmit = (data: any) => {
        console.log("Payment Data:", data); // optional: process payment logic here
        setShowPaymentSuccess(true); // show success popup
      };


    return (
        <div className="max-w-[100%] mx-auto space-y-6 pt-10">
            {/* Mode Selection */}

            {mode === "appoinmentdetails" && (
              <div className="space-y-6">
                {/* Step Tabs */}
                <div className="flex items-center justify-between mb-4">
                  {["Doctor & Slot", "Patient Details", "Notifications", "Payment"].map(
                    (label, index) => (
                      <div key={label} className="flex items-center">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
                            step === index + 1
                              ? "bg-blue-600 text-white"
                              : "bg-gray-200 text-gray-600"
                          }`}
                        >
                          {index + 1}
                        </div>
                        <p
                          className={`ml-2 font-medium ${
                            step === index + 1 ? "text-blue-600" : "text-gray-500"
                          }`}
                        >
                          {label}
                        </p>
                        {index < 3 && <div className="w-40 h-[2px] bg-gray-300 mx-4"></div>}
                      </div>
                    )
                  )}
                </div>

                {/* Step 1: Doctor Selection */}
                {step === 1 && (
                <div className="w-full">
                  <div className="bg-white rounded-2xl shadow-lg p-6 transition hover:shadow-xl">
                    <div className="flex flex-col md:flex-row gap-6">
                      {/* Date of Appointment */}
                      <Field className="flex-1">
                        <Label>Date of Appointment<span className="text-red-500">*</span></Label>
                        <Input
                          type="date"
                          {...register("appointmentDate", {
                            required: "Appointment date is required",
                          })}
                          onChange={(e) => {
                            const selectedDate = e.target.value;
                            setValue("appointmentDate", selectedDate);

                            if (selectedDate) {
                              const selectedDay = new Date(selectedDate).toLocaleDateString("en-US", {
                                weekday: "long",
                              });
                              setFilteredDay(selectedDay);
                            } else {
                              setFilteredDay("");
                            }
                          }}
                        />
                        {errors.appointmentDate && (
                          <Error_Msg>{errors.appointmentDate.message}</Error_Msg>
                        )}
                      </Field>
                    </div>

                    {/* Filtered Doctor List */}
                    {filteredDay && (
                      <div className="mt-6">
                        <h3 className="font-semibold text-lg mb-3">
                          Doctors Available on {filteredDay}
                        </h3>
                        <div className="space-y-4">
                          {filteredDoctors.length > 0 ? (
                            filteredDoctors.map((doctor) => (
                              <div
                                key={doctor.id}
                                className={`p-4 border rounded-lg transition ${
                                  selectedDoctorId === doctor.id
                                    ? "border-blue-600 bg-blue-50"
                                    : "border-gray-200 hover:border-blue-400"
                                }`}
                              >
                                <div className="flex justify-between items-center">
                                  <div>
                                    <h4 className="font-semibold text-gray-800">{doctor.name}</h4>
                                    <p className="text-sm text-gray-600">
                                      Consultation Fee: ₹{doctor.counsulationFee}{" "}
                                      <span className="text-green-600 font-medium">
                                        (Discount ₹{doctor.discount})
                                      </span>
                                    </p>
                                  </div>
                                  <Button
                                    type="button"
                                    variant={selectedDoctorId === doctor.id ? "default" : "outline"}
                                    onClick={() => {
                                      setSelectedDoctorId(doctor.id);
                                      setSelectedSlots((prev) => ({
                                        ...prev,
                                        [doctor.id]: null,
                                      }));
                                    }}
                                  >
                                    {selectedDoctorId === doctor.id ? "Selected" : "Select"}
                                  </Button>
                                </div>

                                {/* Slots for that day */}
                                <div className="mt-3 flex flex-wrap gap-2">
                                  {doctor.slots[filteredDay]?.map((slot) => (
                                    <button
                                      key={slot}
                                      type="button"
                                      onClick={() => {
                                        setSelectedDoctorId(doctor.id); 
                                        setSelectedSlots({ [doctor.id]: slot });
                                      }}
                                      className={`px-3 py-1 rounded-md border text-sm transition-all duration-200
                                        ${
                                          selectedSlots[doctor.id] === slot
                                            ? "bg-blue-600 text-white border-blue-600"
                                            : "bg-gray-100 hover:bg-gray-200 border-gray-300"
                                        }`}
                                    >
                                      {slot}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ))
                          ) : (
                            <p className="text-gray-500">No doctors available on {filteredDay}</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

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

                {/* Step 3: Notifications */}
                {step === 3 && (
                  <div className="space-y-4">
                    <div className="bg-white rounded-2xl shadow-lg p-6 transition hover:shadow-xl">
                      <form onSubmit={handleSubmit(() => setStep(4))} className="space-y-4">
                        {/* Consultation Type */}
                        <Field>
                          <Label>
                            Consultation Type <span className="text-red-500">*</span>
                          </Label>
                          <div className="flex items-center gap-4">
                            <label className="flex items-center gap-2">
                              <input
                                type="radio"
                                value="Gynae"
                                {...register("consultationType", {
                                  required: "Please select a consultation type",
                                })}
                              />
                              Gynae
                            </label>
                            <label className="flex items-center gap-2">
                              <input
                                type="radio"
                                value="Obstetrics"
                                {...register("consultationType", {
                                  required: "Please select a consultation type",
                                })}
                              />
                              Obstetrics
                            </label>
                          </div>
                          {errors.consultationType && (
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
                              minLength: {
                                value: 10,
                                message: "Reason must be at least 10 characters long",
                              },
                            })}
                            placeholder="Describe reason for visit..."
                            className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            rows={3}
                          />
                          {errors.reason && <Error_Msg>{errors.reason.message}</Error_Msg>}
                        </Field>

                        {/* Notifications */}
                        <Field>
                          <Label>
                            Notifications <span className="text-red-500">*</span>
                          </Label>
                          <div className="flex flex-row gap-6">
                            <label className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                value="Email"
                                {...register("notifications", {
                                  validate: (value, allValues) =>
                                    (Array.isArray(allValues.notifications) &&
                                      allValues.notifications.length > 0) ||
                                    "Please select at least one notification method",
                                })}
                              />
                              Email
                            </label>
                            <label className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                value="SMS"
                                {...register("notifications", {
                                  validate: (value, allValues) =>
                                    (Array.isArray(allValues.notifications) &&
                                      allValues.notifications.length > 0) ||
                                    "Please select at least one notification method",
                                })}
                              />
                              SMS
                            </label>
                          </div>
                          {errors.notifications && (
                            <Error_Msg>{errors.notifications.message}</Error_Msg>
                          )}
                        </Field>
                      </form>
                    </div>
                  </div>
                )}


                {/* Step 4 - Payment */}
                {step === 4 && (
                  <div className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
                    <form onSubmit={handleSubmit(handlePaymentSubmit)}>
                      <Field>
                        <Label>Payment Mode <span className="text-red-500">*</span></Label>
                        <select
                          {...register("paymentMode", { required: "Select payment mode" })}
                          className="border p-2 rounded-md w-full"
                        >
                          <option value="">Select Mode</option>
                          <option value="Cash">Cash</option>
                          <option value="Card">Card</option>
                          <option value="UPI">UPI</option>
                        </select>
                        {errors.paymentMode && <Error_Msg>{errors.paymentMode.message}</Error_Msg>}
                      </Field>

                      <Field>
                        <Label>Total Amount (₹)</Label>
                        <Input
                          type="number"
                          {...register("totalAmount", { required: "Enter total amount" })}
                          placeholder="Enter amount"
                        />
                        {errors.totalAmount && <Error_Msg>{errors.totalAmount.message}</Error_Msg>}
                      </Field>

                      <Field>
                        <Label>Payment Status</Label>
                        <select {...register("paymentStatus")} className="border p-2 rounded-md w-full">
                          <option value="Pending">Pending</option>
                          <option value="Paid">Paid</option>
                        </select>
                      </Field>

                      <div className="flex justify-end mt-6">
                        {/* ✅ Final Submit */}
                        <Button type="submit" className="flex items-center gap-2">
                          Save & Continue
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </div>
                    </form>
                  </div>
                )}

                {showPaymentSuccess && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 h-full">
                  <div className="bg-white rounded-xl p-6 w-96 text-center shadow-xl space-y-4">
                    <h2 className="text-xl font-semibold text-green-600">Payment Successful 🎉</h2>
                    <p>Your appointment has been booked successfully.</p>
                    <Button
                      onClick={() => {
                        setShowPaymentSuccess(false);
                        navigate("/admin/appointments"); // 👈 redirect
                      }}
                    >
                      OK
                    </Button>
                  </div>
                </div>
              )}


                {/* Step Navigation Buttons */}
                <div className="flex justify-between pt-4">
                  {step > 1 ? (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep(step - 1)}
                    >
                      Previous
                    </Button>
                  ) : (
                    <div></div>
                  )}

                  {step < 4 ? (
                    <Button
                      type="button"
                      onClick={() => {
                        if (step === 1) {
                          if (!selectedDoctorId) {
                            setDialogMessage("Please select a doctor before continuing.");
                            setShowDialog(true);
                            return;
                          }
                          if (!selectedSlots[selectedDoctorId]) {
                            setDialogMessage("Please select a time slot before continuing.");
                            setShowDialog(true);
                            return;
                          }
                          setStep(2);
                        } else if (step === 2) {
                          handleSubmit(() => setStep(3))();
                        } else if (step === 3) {
                          handleSubmit(() => setStep(4))(); // ✅ move to Payment after validation
                        }
                      }}
                    >
                      Next
                    </Button>
                  ) : (
                    ""
                  )}
                </div>

                <DialogBox
                  isOpen={showDialog}
                  title={dialogTitle}
                  message={dialogMessage}
                  onClose={() => setShowDialog(false)}
                  confirmLabel="OK"
                />
              </div>
            )}
            </div>
        );
    }