import React, { useState } from "react";
import { Field } from "@/ui/components/field";
import { Textarea } from "@/ui/components/textarea";
import { Label } from "@radix-ui/react-label";
import { useForm } from "react-hook-form";
import { Input } from "@/ui/components/input";

type MedicalHistory = {
  pasthistory: string;
  personalhistory: string;
  familyhistory: string;
  presentmedication: string;
};

type ObstetricHistoryRow = {
  year: string;
  antenatal: string;
  modeOfDelivery: string;
  sex: string;
  weight: string;
  remarks: string;
};

export default function MedicalHistoryStep() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<MedicalHistory>();

  const [rows, setRows] = useState<ObstetricHistoryRow[]>([
    { year: "", antenatal: "", modeOfDelivery: "", sex: "", weight: "", remarks: "" },
  ]);

  const handleAddRow = () => {
    setRows([
      ...rows,
      { year: "", antenatal: "", modeOfDelivery: "", sex: "", weight: "", remarks: "" },
    ]);
  };

  const handleChange = (index: number, field: keyof ObstetricHistoryRow, value: string) => {
    const updatedRows = [...rows];
    updatedRows[index][field] = value;
    setRows(updatedRows);
  };

  const onSubmit = (data: MedicalHistory) => {
    console.log("Form Data:", data);
    console.log("Obstetric History:", rows);
  };

  return (
    <div className="bg-white rounded-2xl shadow-md p-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Past / Personal History */}
        <section className=" rounded-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field>
              <Label>Past History</Label>
              <Textarea {...register("pasthistory")} placeholder="Enter past history" rows={3} />
            </Field>

            <Field>
              <Label>Personal History</Label>
              <Textarea {...register("personalhistory")} placeholder="Enter personal history" rows={3} />
            </Field>
          </div>
        </section>

        {/* Family / Present Medication */}
        <section className="rounded-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field>
              <Label>Family History</Label>
              <Textarea {...register("familyhistory")} placeholder="Enter family history" rows={3} />
            </Field>

            <Field>
              <Label>Present Medication</Label>
              <Textarea {...register("presentmedication")} placeholder="Enter current medication" rows={3} />
            </Field>
          </div>
        </section>

        {/* Obstetric History Table */}
        <section className="rounded-lg">
          <h3 className="text-lg font-semibold mb-4">Previous Obstetric History</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-300 divide-y divide-gray-300">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-3 py-2 text-left">#</th>
                  <th className="px-3 py-2 text-left">Year</th>
                  <th className="px-3 py-2 text-left">Antenatal</th>
                  <th className="px-3 py-2 text-left">Mode of Delivery</th>
                  <th className="px-3 py-2 text-left">Sex</th>
                  <th className="px-3 py-2 text-left">Weight</th>
                  <th className="px-3 py-2 text-left">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={index} className="border-b border-gray-200">
                    <td className="px-3 py-2">{index + 1}</td>
                    <td className="px-3 py-2">
                      <Input value={row.year} onChange={(e) => handleChange(index, "year", e.target.value)} placeholder="Year" />
                    </td>
                    <td className="px-3 py-2">
                      <Input value={row.antenatal} onChange={(e) => handleChange(index, "antenatal", e.target.value)} placeholder="Antenatal" />
                    </td>
                    <td className="px-3 py-2">
                      <Input value={row.modeOfDelivery} onChange={(e) => handleChange(index, "modeOfDelivery", e.target.value)} placeholder="Mode of Delivery" />
                    </td>
                    <td className="px-3 py-2">
                      <Input value={row.sex} onChange={(e) => handleChange(index, "sex", e.target.value)} placeholder="Sex" />
                    </td>
                    <td className="px-3 py-2">
                      <Input value={row.weight} onChange={(e) => handleChange(index, "weight", e.target.value)} placeholder="Weight" />
                    </td>
                    <td className="px-3 py-2">
                      <Input value={row.remarks} onChange={(e) => handleChange(index, "remarks", e.target.value)} placeholder="Remarks" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4">
            <button type="button" onClick={handleAddRow} className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90">
              Add
            </button>
          </div>
        </section>

        <div className="flex justify-end">
          <button type="submit" className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90">
            Save
          </button>
        </div>
      </form>
    </div>
  );
}
