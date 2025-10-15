import React from "react";
import { Button } from "@/ui/components/button";
import { Field } from "@/ui/components/field";
import { Label } from "@/ui/components/label";
import { Input } from "@/ui/components/input";
import Error_Msg from "@/ui/components/Error_Message/Error_Msg";
import { doctors } from "./doctors";
import type { Doctor } from "./doctors";

interface Step1Props {
  register: any;
  setValue: any;
  errors: any;
  selectedDoctorId: number | "";
  setSelectedDoctorId: (id: number) => void;
  selectedSlots: Record<string, string | null>;
  setSelectedSlots: (slots: Record<string, string | null>) => void;
  filteredDoctors: Doctor[];
  setFilteredDoctors: (docs: Doctor[]) => void;
  filteredDay: string;
  setFilteredDay: (day: string) => void;
}

export default function Step1_DoctorSelection({
  register,
  setValue,
  errors,
  selectedDoctorId,
  setSelectedDoctorId,
  selectedSlots,
  setSelectedSlots,
  filteredDoctors,
  setFilteredDoctors,
  filteredDay,
  setFilteredDay,
}: Step1Props) {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <Field>
        <Label>
          Date of Appointment <span className="text-red-500">*</span>
        </Label>
        <Input
          type="date"
          {...register("appointmentDate", { required: "Appointment date is required" })}
          onChange={(e) => {
            const selectedDate = e.target.value;
            setValue("appointmentDate", selectedDate);
            if (selectedDate) {
              const selectedDay = new Date(selectedDate).toLocaleDateString("en-US", { weekday: "long" });
              setFilteredDay(selectedDay);
              setFilteredDoctors(doctors.filter((doc) => doc.slots[selectedDay]));
            } else {
              setFilteredDoctors([]);
              setFilteredDay("");
            }
          }}
        />
        {errors.appointmentDate && <Error_Msg>{errors.appointmentDate.message}</Error_Msg>}
      </Field>

      {filteredDay && (
        <div className="mt-6">
          <h3 className="font-semibold text-lg mb-3">Doctors Available on {filteredDay}</h3>
          {filteredDoctors.length > 0 ? (
            filteredDoctors.map((doctor) => (
              <div
                key={doctor.id}
                className={`p-4 border rounded-lg mb-3 ${
                  selectedDoctorId === doctor.id ? "border-blue-600 bg-blue-50" : "border-gray-200"
                }`}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-semibold">{doctor.name}</h4>
                    <p className="text-sm text-gray-600">
                      Fee: ₹{doctor.counsulationFee}{" "}
                      <span className="text-green-600 font-medium">(Discount ₹{doctor.discount})</span>
                    </p>
                  </div>
                  <Button
                    variant={selectedDoctorId === doctor.id ? "default" : "outline"}
                    onClick={() => setSelectedDoctorId(doctor.id)}
                  >
                    {selectedDoctorId === doctor.id ? "Selected" : "Select"}
                  </Button>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {doctor.slots[filteredDay]?.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSelectedSlots({ [doctor.id]: slot })}
                      className={`px-3 py-1 rounded-md border text-sm ${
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
      )}
    </div>
  );
}
