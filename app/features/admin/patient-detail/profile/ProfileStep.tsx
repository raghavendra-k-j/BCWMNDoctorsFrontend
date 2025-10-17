import React from "react";
import { useForm } from "react-hook-form";
import { Input } from "@/ui/components/input";
import { Label } from "@/ui/components/label";
import { Button } from "@/ui/components/button";
import { Field } from "@/ui/components/field";
import { Textarea } from "@/ui/components/textarea";

type ProfileFormValues = {
  registrationNumber: string;
  name: string;
  age: string;
  husbandName: string;
  phone: string;
  address: string;
  lmp: string;
  edd: string;
  scanEdd: string;
  gestationalAge: string;
  bloodGroup: string;
  menstrualCycle: string;
  gravida: string;
  para: string;
  allergies: string;
  risks: string;
  comments: string;
};

export default function ProfileStep() {
  const { register, handleSubmit } = useForm<ProfileFormValues>({
    defaultValues: {
      registrationNumber: "",
      name: "",
      age: "",
      husbandName: "",
      phone: "",
      address: "",
      lmp: "",
      edd: "",
      scanEdd: "",
      gestationalAge: "",
      bloodGroup: "",
      menstrualCycle: "Regular",
      gravida: "",
      para: "",
      allergies: "",
      risks: "",
      comments: "",
    },
  });

  const onSubmit = (data: ProfileFormValues) => {
    console.log("Form Data:", data);
    alert("✅ Data saved successfully!");
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="bg-white rounded-2xl shadow-md p-6 space-y-6"
    >
      {/* Row: Registration Number, Name, Age, Address */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Field>
          <Label>Registration Number</Label>
          <Input {...register("registrationNumber")} placeholder="56789" />
        </Field>

        <Field>
          <Label>Name</Label>
          <Input {...register("name")} placeholder="Bhagyalakshmi" />
        </Field>

        <Field>
          <Label>Age</Label>
          <Input {...register("age")} placeholder="34" />
        </Field>

          
        <Field>
          <Label>Address</Label>
          {/* <Textarea
            {...register("address")}
            placeholder="Post Kumuli Basur, Taluk Sindhnur, Rai Chor district, Karnataka"
            rows={2}
          /> */}
          <Input {...register("address")} placeholder="Post Kumuli Basur, Taluk Sindhnur, Rai Chor district, Karnataka" />
        </Field>
      </div>

      {/* Row: Husband Name & Phone */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        
          <Field>
            <Label>Husband Name</Label>
            <Input {...register("husbandName")} placeholder="Kashappa" />
          </Field>

          <Field>
            <Label>Phone</Label>
            <Input {...register("phone")} placeholder="67894523" />
        </Field>
        

        <Field>
          <Label>LMP</Label>
          <Input type="date" {...register("lmp")} />
        </Field>

        <Field>
          <Label>EDD</Label>
          <Input type="date" {...register("edd")} />
        </Field>

        <Field>
          <Label>Scan EDD</Label>
          <Input type="date" {...register("scanEdd")} />
        </Field>

        <Field>
          <Label>Gestational Age</Label>
          <Input {...register("gestationalAge")} placeholder="39w 6d" />
        </Field>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Field>
          <Label>Blood Group</Label>
          <select
            {...register("bloodGroup")}
            className="border rounded-md px-3 py-2 w-full text-sm focus:outline-none focus:ring focus:ring-blue-200"
          >
            <option value="">Select</option>
            <option value="AB+">AB+</option>
            <option value="A+">A+</option>
            <option value="B+">B+</option>
            <option value="O+">O+</option>
          </select>
        </Field>

        <Field>
          <Label>Menstrual Cycle</Label>
          <div className="flex items-center gap-4 mt-1">
            <label className="flex items-center gap-1 text-sm">
              <input
                type="radio"
                value="Regular"
                {...register("menstrualCycle")}
                defaultChecked
              />
              Regular
            </label>
            <label className="flex items-center gap-1 text-sm">
              <input
                type="radio"
                value="Irregular"
                {...register("menstrualCycle")}
              />
              Irregular
            </label>
          </div>
        </Field>

        <Field>
          <Label>Gravida</Label>
          <Input {...register("gravida")} placeholder="Enter gravida" />
        </Field>

        <Field>
          <Label>Para</Label>
          <Input {...register("para")} placeholder="Enter para" />
        </Field>
      </div>

      {/* Pregnancy Details Row */}
      {/* <div className="grid grid-cols-1 md:grid-cols-4 gap-4"></div> */}

      {/* Other Details Row */}
      {/* <div className="grid grid-cols-1 md:grid-cols-4 gap-4"></div> */}

      {/* Allergies, Risks, Comments */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Field>
          <Label>Allergies</Label>
          <Textarea
            {...register("allergies")}
            placeholder="List any known allergies"
            rows={2}
          />
        </Field>

        <Field>
          <Label>Risks</Label>
          <Textarea
            {...register("risks")}
            placeholder="List any known risks or concerns"
            rows={2}
          />
        </Field>

        <Field>
          <Label>Comments</Label>
          <Textarea
            {...register("comments")}
            placeholder="Any additional comments or notes"
            rows={2}
          />
        </Field>
      </div>

      <div className="flex justify-end pt-4">
        <Button type="submit">Save Profile</Button>
      </div>
    </form>
  );
}
