import React from "react";
import { useForm } from "react-hook-form";
import { observer } from "mobx-react-lite";
import { Input } from "@/ui/components/input";
import { Label } from "@/ui/components/label";
import { Button } from "@/ui/components/button";
import { Field } from "@/ui/components/field";
import { Textarea } from "@/ui/components/textarea";
import { ProfileProvider, useProfileStore } from "./context";
import { DetailPanelCard } from "@/features/shared/components/card/detail-panel-card";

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

function ProfileStepInner() {
  const store = useProfileStore();

  const { register, handleSubmit, reset } = useForm<ProfileFormValues>({
    defaultValues: { ...store },
  });

  const onSubmit = (data: ProfileFormValues) => {
    Object.entries(data).forEach(([key, value]) => {
      store.updateField(key, value as string);
    });
    alert("Data saved successfully!");
  };

  return (
    <div className="p-4">
    <DetailPanelCard>
    <form
      onSubmit={handleSubmit(onSubmit)}
      className=""
    >
      {/* Row: Registration Number, Name, Age, Address */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4">
        <Field>
          <Label>Registration Number</Label>
          <Input {...register("registrationNumber")} placeholder="" />
        </Field>

        <Field>
          <Label>Name</Label>
          <Input {...register("name")} placeholder="" />
        </Field>

        <Field>
          <Label>Age</Label>
          <Input {...register("age")} placeholder="" />
        </Field>

        <Field>
          <Label>Address</Label>
          <Input
            {...register("address")}
            placeholder=""
          />
        </Field>
      </div>

      {/* Row: Husband Name, Phone, Dates, Gestational Age */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4 p-4">
        <Field>
          <Label>Husband Name</Label>
          <Input {...register("husbandName")} placeholder="" />
        </Field>

        <Field>
          <Label>Phone</Label>
          <Input {...register("phone")} placeholder="" />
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
          <Input {...register("gestationalAge")} placeholder="" />
        </Field>
      </div>

      {/* Row: Blood Group, Menstrual Cycle, Gravida, Para */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4">
        <Field>
          <Label>Blood Group</Label>
          {/* Styled dropdown to match Input fields */}
            <select
              {...register("bloodGroup")}
              className="border border-gray-300 rounded-md px-3 py-2 w-full text-sm 
                        focus:outline-none focus:ring-2 focus:ring-blue-200 
                        focus:border-blue-400 bg-[#fafbfc] transition">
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
          <Input {...register("gravida")} placeholder="" />
        </Field>

        <Field>
          <Label>Para</Label>
          <Input {...register("para")} placeholder="" />
        </Field>
      </div>

      {/* Allergies, Risks, Comments */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4">
        <Field>
          <Label>Allergies</Label>
          <Textarea
            {...register("allergies")}
            placeholder=""
            rows={2}
          />
        </Field>

        <Field>
          <Label>Risks</Label>
          <Textarea
            {...register("risks")}
            placeholder=""
            rows={2}
          />
        </Field>

        <Field>
          <Label>Comments</Label>
          <Textarea
            {...register("comments")}
            placeholder=""
            rows={2}
          />
        </Field>
      </div>

      {/* Buttons */}
      <div className="flex justify-end pt-4 gap-3 p-4">
        <Button type="button" variant="outline" onClick={() => reset()}>
          Reset
        </Button>
        <Button type="submit">Save Profile</Button>
      </div>
    </form>
    </DetailPanelCard>
    </div>
  );
}

function ProfileStep() {
  return (
    <ProfileProvider>
      <ProfileStepInner />
    </ProfileProvider>
  );
}

export default observer(ProfileStep);
