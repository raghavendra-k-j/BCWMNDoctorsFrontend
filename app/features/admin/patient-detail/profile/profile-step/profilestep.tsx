import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Observer, observer } from "mobx-react-lite";
import { Input } from "@/ui/components/input";
import { Label } from "@/ui/components/label";
import { Button } from "@/ui/components/button";
import { Field } from "@/ui/components/field";
import { Textarea } from "@/ui/components/textarea";
import { useProfileStore } from "./context";
import { ProfileContext } from './context'
import { DetailPanelCard } from "@/features/shared/components/card/detail-panel-card";
import { Select,  SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/ui/components/select";
import { ProfileStore } from "./store";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { useParams } from "react-router";

    interface ProfileProviderProps {
      children: React.ReactNode;
    }

    export function ProfileProvider({ children }: ProfileProviderProps) {
      const storeRef = useRef<ProfileStore | null>(null);
        if (!storeRef.current) {
          storeRef.current = new ProfileStore();
        }
      return (
        <ProfileContext.Provider value={storeRef.current}>
          {children}
        </ProfileContext.Provider>
      );
    }

export type ProfileFormValues = {
  name: string;
  phonePrimary: string;
  phoneSecondary: string;
  whatsappNumber: string;
  email: string;
  dob: string;
  age: string;
  height: string;
  weight: string;
  occupation: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  pincode: string;
  state: string;
  country: string;
  hospitalName: string;
  bloodGroup: string;
  consultingIncharge: string;
  menstrualCycle: string;
  pregnancyStatus: string;
  allergies: string;
  risks: string;
  planOfManagement: string;
  comments: string;
  profilePic?: File | null;
};

function ProfileStepInner() {
  const someStore = useProfileStore();
  const params = useParams();
  const patientIdStr = params.patientId;
  const patientId = Number(patientIdStr);
  const storeRef = useRef<ProfileStore | null>(null);
  if (storeRef.current == null) {
    storeRef.current = new ProfileStore();
  }
  const store = storeRef.current;
  useEffect(() => {
  if (store.profileDetailState.isInit) {
    store.loadProfile(patientId);
  }
}, [store, patientId]);

  const [profilePic, setProfilePic] = useState<File | null>(null);
  const [isSameNumber, setIsSameNumber] = useState(false);
  
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    defaultValues: { ...store },
  });

  // Auto-calculate age from DOB
  const dob = watch("dob");
  useEffect(() => {
    if (dob) {
      const birthDate = new Date(dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < birthDate.getDate())
      ) {
        age--;
      }
      setValue("age", age.toString());
    }
  }, [dob, setValue]);

  const onSubmit = (data: ProfileFormValues) => {
    Object.entries(data).forEach(([key, value]) => {
      store.updateField(key, value as string);
    });
    alert("Data saved successfully!");
    reset();
  };

  return (
    <ProfileContext.Provider value={store}>
    <div className="p-4 max-h-[83vh] overflow-y-auto custom-scrollbar">
      <DetailPanelCard>
        <SomeCOmponent />
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 p-4">
          {/* === Profile Header === */}
          <div className="flex items-center justify-between border-b pb-4">
            {/* === Profile Header Row === */}
            <div className="flex items-center justify-between mb-4 w-full">
              {/* Profile Picture Section */}
              <div className="flex items-center gap-4">
                <div className="relative w-20 h-20">
                  {profilePic ? (
                    <img
                      src={URL.createObjectURL(profilePic)}
                      alt="Profile"
                      className="w-20 h-20 rounded-full object-cover shadow-sm"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full border border-dashed border-gray-400 flex items-center justify-center text-xs text-gray-500">
                      No Image
                    </div>
                  )}
                </div>

                <Label className="cursor-pointer text-sm text-blue-600 hover:underline">
                  Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setProfilePic(file);
                        setValue("profilePic", file);
                      }
                    }}
                  />
                </Label>
              </div>

              {/* Buttons Section */}
              <div className="ml-auto flex gap-3">
                <Button type="button" variant="outline" onClick={() => reset()}>
                  Reset
                </Button>
                <Button type="submit">Save Profile</Button>
              </div>
            </div>
          </div>

          {/* === Scrollable Form === */}
          <div className="">
            {/* ===== General Information ===== */}
            <section>
              <h2 className="text-lg font-semibold pb-2 mb-4">
                General Information
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4 md:grid-cols-4">
                {/* Name */}
                <Field>
                  <Label>
                    Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    {...register("name", { required: "Name is required" })}
                    placeholder=""
                  />
                  {errors.name && (
                    <p className="text-destructive text-xs">
                      {errors.name.message}
                    </p>
                  )}
                </Field>

                {/* Phone (Primary) */}
                <Field>
                  <Label>
                    Phone (Primary) <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    {...register("phonePrimary", {
                      required: "Phone number is required",
                      pattern: {
                        value: /^[0-9]{10}$/,
                        message: "Enter valid 10-digit number",
                      },
                    })}
                    placeholder=""
                  />
                  {errors.phonePrimary && (
                    <p className="text-destructive text-xs">
                      {errors.phonePrimary.message}
                    </p>
                  )}
                </Field>

                {/* Secondary Phone */}
                <Field>
                  <Label>Phone (Secondary)</Label>
                  <Input {...register("phoneSecondary")} placeholder="" />
                </Field>

                {/* WhatsApp Number */}
                <Field>
                  <div className="flex items-center justify-between">
                    <Label>
                      WhatsApp Number{" "}
                      <span className="text-destructive">*</span>
                    </Label>

                    {/* Checkbox */}
                    <label className="flex items-center text-xs gap-1">
                      <input
                        type="checkbox"
                        onChange={(e) => {
                          const phonePrimary = watch("phonePrimary");
                          if (e.target.checked && phonePrimary) {
                            setValue("whatsappNumber", phonePrimary);
                            setIsSameNumber(true);
                          } else {
                            setValue("whatsappNumber", "");
                            setIsSameNumber(false);
                          }
                        }}
                      />
                      Same as Primary
                    </label>
                  </div>

                  <Input
                    {...register("whatsappNumber", {
                      required: "WhatsApp number is required",
                      pattern: {
                        value: /^[0-9]{10}$/,
                        message: "Enter valid 10-digit number",
                      },
                    })}
                    placeholder=""
                    disabled={isSameNumber}
                  />
                  {errors.whatsappNumber && (
                    <p className="text-destructive text-xs">
                      {errors.whatsappNumber.message}
                    </p>
                  )}
                </Field>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 md:grid-cols-4 gap-4 mt-4">
                {/* Email */}
                <Field>
                  <Label>
                    Email <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: "Enter valid email",
                      },
                    })}
                    placeholder=""
                  />
                  {errors.email && (
                    <p className="text-destructive text-xs">
                      {errors.email.message}
                    </p>
                  )}
                </Field>

                {/* DOB */}
                <Field>
                  <Label>Date of Birth</Label>
                  <Input type="date" {...register("dob")} />
                </Field>

                {/* Age */}
                <Field>
                  <Label>
                    Age <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    {...register("age", {
                      required: "Age is required",
                    })}
                    readOnly
                  />
                  {errors.age && (
                    <p className="text-destructive text-xs">
                      {errors.age.message}
                    </p>
                  )}
                </Field>

                {/* Height */}
                <Field>
                  <Label>
                    Height <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    {...register("height", { required: "Height is required" })}
                    placeholder=""
                  />
                  {errors.height && (
                    <p className="text-destructive text-xs">
                      {errors.height.message}
                    </p>
                  )}
                </Field>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 md:grid-cols-4 gap-4 mt-4">
                {/* Weight */}
                <Field>
                  <Label>
                    Weight <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    {...register("weight", { required: "Weight is required" })}
                    placeholder=""
                  />
                  {errors.weight && (
                    <p className="text-destructive text-xs">
                      {errors.weight.message}
                    </p>
                  )}
                </Field>

                <Field>
                  <Label>Occupation</Label>
                  <Input {...register("occupation")} placeholder="" />
                </Field>
              </div>
            </section>

            {/* ===== Address ===== */}
            <section>
              <h2 className="text-lg font-semibold mt-4 pb-2 mb-4">Address</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 gap-4">
                <Field>
                  <Label>
                    Address Line 1 <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    {...register("addressLine1", {
                      required: "Address Line 1 is required",
                    })}
                    rows={2}
                    className="resize-none"
                  />
                  {errors.addressLine1 && (
                    <p className="text-destructive text-xs">
                      {errors.addressLine1.message}
                    </p>
                  )}
                </Field>

                <Field>
                  <Label>Address Line 2</Label>
                  <Textarea {...register("addressLine2")} rows={2} />
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4 md:grid-cols-4 mt-4">
                <Field>
                  <Label>
                    City <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    {...register("city", { required: "City is required" })}
                  />
                  {errors.city && (
                    <p className="text-destructive text-xs">
                      {errors.city.message}
                    </p>
                  )}
                </Field>

                <Field>
                  <Label>Pincode</Label>
                  <Input {...register("pincode")} />
                </Field>

                <Field>
                  <Label>
                    State <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    {...register("state", { required: "State is required" })}
                  />
                  {errors.state && (
                    <p className="text-destructive text-xs">
                      {errors.state.message}
                    </p>
                  )}
                </Field>

                <Field>
                  <Label>
                    Country <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    {...register("country", {
                      required: "Country is required",
                    })}
                  />
                  {errors.country && (
                    <p className="text-destructive text-xs">
                      {errors.country.message}
                    </p>
                  )}
                </Field>
              </div>
            </section>

            {/* ===== Medical Info ===== */}
            <section>
              <h2 className="text-lg font-semibold pb-2 mb-4 mt-4">
                Medical Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                <Field>
                  <Label>Hospital Name</Label>
                  <Input {...register("name")} />
                </Field>

                <Field>
                  <Label>Blood Group</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select blood group" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A+">A+</SelectItem>
                      <SelectItem value="B+">B+</SelectItem>
                      <SelectItem value="AB+">AB+</SelectItem>
                      <SelectItem value="O+">O+</SelectItem>
                      <SelectItem value="A-">A-</SelectItem>
                      <SelectItem value="B-">B-</SelectItem>
                      <SelectItem value="AB-">AB-</SelectItem>
                      <SelectItem value="O-">O-</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>

                <Field>
                  <Label>
                    Consulting Incharge Name{" "}
                    <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    {...register("consultingIncharge", {
                      required: "Consulting Incharge is required",
                    })}
                    placeholder=""
                  />
                  {errors.consultingIncharge && (
                    <p className="text-destructive text-xs">
                      {errors.consultingIncharge.message}
                    </p>
                  )}
                </Field>

                <Field>
                  <Label>Menstrual Cycle</Label>
                  <div className="flex items-center gap-4 mt-1">
                    <label className="flex items-center gap-1 text-sm">
                      <input
                        type="radio"
                        value="Regular"
                        {...register("menstrualCycle")}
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
                  <Label>Pregnancy Status</Label>
                  <div className="flex items-center gap-4 mt-1">
                    <label className="flex items-center gap-1 text-sm">
                      <input type="radio" value="Yes" /> Yes
                    </label>
                    <label className="flex items-center gap-1 text-sm">
                      <input type="radio" value="No" /> No
                    </label>
                  </div>
                </Field>
              </div>
            </section>

            {/* ===== Additional Info ===== */}
            <section>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 gap-4 mt-4">
                <Field>
                  <Label>Allergies</Label>
                  <Textarea {...register("allergies")} rows={2} />
                </Field>

                <Field>
                  <Label>Risks</Label>
                  <Textarea {...register("risks")} rows={2} />
                </Field>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 gap-4 mt-4">
                <Field>
                  <Label>Plan Of Management</Label>
                  <Textarea rows={2} />
                </Field>
                <Field>
                  <Label>Basic Comments</Label>
                  <Textarea {...register("comments")} rows={2} />
                </Field>
              </div>
            </section>
          </div>
        </form>
      </DetailPanelCard>
    </div>
  </ProfileContext.Provider>
  );
}

function SomeCOmponent() {
  const store = useProfileStore();
  return (
    <Observer>
      {() => {
        if (store.profileDetailState.isError) {
          return (
            <AdminPageError
              appError={store.profileDetailState.error}
              onRetry={() => {}}
            />
          );
        }
        return null;
      }}
    </Observer>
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
