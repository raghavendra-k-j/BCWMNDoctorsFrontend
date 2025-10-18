import React, { useState, useEffect } from "react";
import { Button } from "@/ui/components/button";
import DialogBox from "@/ui/components/dialog_box/DialogBox";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { doctors } from "./doctors";
import Step1_DoctorSelection from "./Step1_DoctorSelection";
import Step2PatientDetails from "./Step2PatientDetails";
import type { Step2FormValues } from "./Step2PatientDetails";
import Step3Notifications from "./Step3Notifications";
import Step4Payment from "./Step4Payment";

export interface AppointmentForm extends Step2FormValues {
  hospitalId?: string;
  fullName: string;
  dob: string;
  phone: string;
  whatsapp: string;
  email: string;
  city: string;
  state: string;
  country: string;
  emergencyName: string;
  emergencyPhone: string;
  emergencyRelation: string;
  consultationType: string;
  reason: string;
  notifications?: string[];
  appointmentDate?: string;
  paymentMode: string;
  totalAmount: number;
  paymentStatus: string;
}

export default function PatientSelection() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [filteredDay, setFilteredDay] = useState<string>("");
  const [filteredDoctors, setFilteredDoctors] = useState(doctors);
  const [selectedDoctorId, setSelectedDoctorId] = useState<number | "">("");
  const [selectedSlots, setSelectedSlots] = useState<Record<string, string | null>>({});
  const [showDialog, setShowDialog] = useState(false);
  const [dialogMessage, setDialogMessage] = useState("");
  const [dialogTitle] = useState("Notice");
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<AppointmentForm>({
    mode: "onChange",
    defaultValues: { country: "India" },
  });

  const dob = watch("dob");
  useEffect(() => {
    if (dob) {
      const age = new Date().getFullYear() - new Date(dob).getFullYear();
      setValue("age", age);
    }
  }, [dob, setValue]);

  const handleNext = () => {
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
      handleSubmit(() => setStep(4))();
    }
  };

  const handlePaymentSubmit: SubmitHandler<AppointmentForm> = (data) => {
    console.log("Final appointment data:", data);
    setShowPaymentSuccess(true);
    setTimeout(() => navigate("/admin/appointments"), 1000);
  };

  return (
    <div className="max-w-[100%] mx-auto space-y-6 pt-10">
      {/* Step Indicator */}
      <div className="flex items-center justify-between mb-4">
        {["Doctor & Slot", "Patient Details", "Notifications", "Payment"].map((label, index) => (
          <div key={label} className="flex items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${step === index + 1 ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-600"}`}>
              {index + 1}
            </div>
            <p className={`ml-2 font-medium ${step === index + 1 ? "text-blue-600" : "text-gray-500"}`}>{label}</p>
            {index < 3 && <div className="w-40 h-[2px] bg-gray-300 mx-4"></div>}
          </div>
        ))}
      </div>

      {/* Step Components */}
      {step === 1 && (
        <Step1_DoctorSelection
          register={register}
          setValue={setValue}
          errors={errors}
          selectedDoctorId={selectedDoctorId}
          setSelectedDoctorId={setSelectedDoctorId}
          selectedSlots={selectedSlots}
          setSelectedSlots={setSelectedSlots}
          filteredDoctors={filteredDoctors}
          setFilteredDoctors={setFilteredDoctors}
          filteredDay={filteredDay}
          setFilteredDay={setFilteredDay}
        />
      )}

      {step === 2 && (
        <Step2PatientDetails
          register={register}
          errors={errors}
          handleSubmit={handleSubmit}
          onSubmit={() => setStep(2)}
        />
      )}

      {step === 3 && (
        <Step3Notifications
          register={register}
          errors={errors}
          handleSubmit={handleSubmit}
          onSubmit={() => setStep(3)}
          watch={watch}>
          </Step3Notifications>
      )}

      {step === 4 && (
          <Step4Payment
            register={register}
            errors={errors}
            handleSubmit={handleSubmit}
            onSubmit={handlePaymentSubmit}
          />
        )}

      {/* Navigation Buttons */}
      <div className="flex justify-between pt-4">
        {step > 1 ? (
          <Button variant="outline" onClick={() => setStep(step - 1)}>Previous</Button>
        ) : <div />}
        {step < 4 && <Button onClick={handleNext}>Next</Button>}
      </div>

      {/* Dialog */}
      <DialogBox
        isOpen={showDialog}
        title={dialogTitle}
        message={dialogMessage}
        onClose={() => setShowDialog(false)}
        confirmLabel="OK"
      />

      {/* Payment Success Modal */}
      {showPaymentSuccess && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 h-full">
          <div className="bg-white rounded-xl p-6 w-96 text-center shadow-xl space-y-4">
            <h2 className="text-xl font-semibold text-green-600">Payment Successful 🎉</h2>
            <p>Your appointment has been booked successfully.</p>
            <Button onClick={() => navigate("/admin/appointments")}>OK</Button>
          </div>
        </div>
      )}
    </div>
  );
}
