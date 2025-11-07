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
import { TextField } from "@/ui/components/text-field";
import { TextAreaField } from "@/ui/components/textarea-field";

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
    defaultValues: {
  name: store.name.value,
  phonePrimary: store.mobile.value,
  phoneSecondary: store.mobileSecondary.value,
  whatsappNumber: store.whatsappnumber.value,
  email: store.email.value,
  dob: store.dob.value,
  age: store.age.value,
  height: store.height.value,
  weight: store.weight.value,
  occupation: store.occupation.value,
  addressLine1: store.addressLine1.value,
  addressLine2: store.addressLine2.value,
  city: store.city.value,
  pincode: store.pincode.value,
  state: store.state.value,
  country: store.country.value,
  hospitalName: store.hospitalname.value,
  bloodGroup: store.bloodGroup,
  consultingIncharge: store.consultingIncharge.value,
  menstrualCycle: store.menstrualCycle,
  pregnancyStatus: store.pregnancyStatus,
  allergies: store.allergies.value,
  risks: store.risks.value,
  planOfManagement: store.planofmgmt.value,
  comments: store.basiccmts.value,
  profilePic: store.profilePic,
},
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

  const onSubmit = async (data: ProfileFormValues) => {
  // Validate all fields in the store
  let isValid = true;

  // Loop through all observable fields that have a validator
  Object.entries(store).forEach(([key, field]) => {
    if (field && typeof field.validate === "function") {
      const valid = field.validate(field.value);
      if (!valid) isValid = false;
    }
  });

  // Stop submission if validation failed
  if (!isValid) {
    console.warn("Validation failed. Fix errors before saving.");
    return;
  }

  // Update store fields with form data
  Object.entries(data).forEach(([key, value]) => {
    store.updateField(key, value as string);
  });

  // Optionally trigger store.submitForm() to simulate saving
  await store.submitForm();

  console.log("✅ Data saved successfully!");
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
                  <TextField
                    label="Name"
                    required
                    field={store.name}
                    placeholder=""
                    onlyAlphabets
                  />

                {/* Phone (Primary) */}
                <TextField
                    label="Mobile Number (Primary)"
                    required
                    field={store.mobile}
                    placeholder=""
                    onlyNumbers
                  />

                {/* Secondary Phone */}
                <TextField
                    label="Mobile Number (Secondary)"
                    field={store.mobileSecondary}
                    placeholder=""
                    onlyNumbers
                  />

                {/* WhatsApp Number */}
                <TextField
                    label="Whatsapp Number"
                    required
                    field={store.whatsappnumber}
                    placeholder=""
                    onlyNumbers
                  />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 md:grid-cols-4 gap-4 mt-4">
                {/* Email */}
                <TextField
                    label="Email"
                    required
                    field={store.email}
                    placeholder=""
                    // onlyAlphabets
                  />

                {/* DOB */}
                <TextField
                    label="Date Of Birth"
                    required
                    field={store.dob}
                    placeholder=""
                    // onlyAlphabets
                  />

                {/* Age */}
                <TextField
                    label="Age"
                    required
                    field={store.age}
                    placeholder=""
                    onlyNumbers
                  />

                {/* Height */}
                <TextField
                    label="Height"
                    required
                    field={store.height}
                    placeholder=""
                    onlyNumbers
                  />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 md:grid-cols-4 gap-4 mt-4">
                {/* Weight */}
                <TextField
                    label="Weigth"
                    required
                    field={store.weight}
                    placeholder=""
                    onlyNumbers
                  />
                  
                <TextField
                    label="Occupation"
                    field={store.occupation}
                    placeholder=""
                    onlyAlphabets
                  />
              </div>
            </section>

            {/* ===== Address ===== */}
            <section>
              <h2 className="text-lg font-semibold mt-4 pb-2 mb-4">Address</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 gap-4">
                <TextAreaField
                    label="Address Line  1"
                    required
                    field={store.addressLine1}
                    placeholder=""
                  />

                <TextAreaField
                    label="Address Line 2"
                    field={store.addressLine2}
                    placeholder=""
                  />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4 md:grid-cols-4 mt-4">
                <TextField
                    label="City"
                    required
                    field={store.city}
                    placeholder=""
                    onlyAlphabets
                  />

                <TextField
                    label="Pincode"
                    field={store.pincode}
                    placeholder=""
                  />

                <TextField
                    label="State"
                    required
                    field={store.state}
                    placeholder=""
                    onlyAlphabets
                  />

                <TextField
                    label="Country"
                    required
                    field={store.country}
                    placeholder=""
                    onlyAlphabets
                  />
              </div>
            </section>

            {/* ===== Medical Info ===== */}
            <section>
              <h2 className="text-lg font-semibold pb-2 mb-4 mt-4">
                Medical Information
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                <TextField
                    label="Hospital Name"
                    field={store.hospitalname}
                    placeholder=""
                    onlyAlphabets
                  />

                  <TextField
                    label="Consulting Incharge Name"
                    required
                    field={store.consultingInchargename}
                    placeholder=""
                    onlyAlphabets
                  />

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

                <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Blood Group
                    </label>
                    <Observer>
                      {() => (
                        <Select
                          value={store.bggroup.value}
                          onValueChange={(value) =>
                            store.bggroup.set(value)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select relationship" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="parent">Parent</SelectItem>
                            <SelectItem value="spouse">Spouse</SelectItem>
                            <SelectItem value="sibling">Sibling</SelectItem>
                            <SelectItem value="child">Child</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </Observer>
                    <Observer>
                      {() =>
                        store.bggroup.error ? (
                          <p className="text-xs text-destructive mt-1">
                            {store.bggroup.error}
                          </p>
                        ) : null
                      }
                    </Observer>
                    <Observer>
                      {() =>
                        store.bggroup.value === "other" ? (
                          <div className="mt-2">
                            <TextField
                              label="Specify Relationship"
                              field={store.bggroup}
                              placeholder="Enter custom relationship"
                              required
                            />
                          </div>
                        ) : null
                      }
                    </Observer>
                  </div>

                  
              </div>
            </section>

            {/* ===== Additional Info ===== */}
            <section>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 gap-4 mt-4">
                <TextAreaField
                    label="Allergies"
                    field={store.allergies}
                    placeholder=""
                  />

                <TextAreaField
                    label="Risks"
                    field={store.risks}
                    placeholder=""
                  />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 gap-4 mt-4">
                <TextAreaField
                    label="Plan Of Management"
                    field={store.planofmgmt}
                    placeholder=""
                  />
                <TextAreaField
                    label="Basic Comments"
                    field={store.basiccmts}
                    placeholder=""
                  />
              </div>
            </section>


              <section>
                <h2 className="text-lg font-semibold mt-4 pb-2 mb-4">Emergency</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-3 gap-4">
                    <TextField
                    label="Emergency Mobile Number"
                    field={store.emergencyContactNumber}
                    placeholder=""
                    onlyAlphabets
                  />

                   <TextField
                    label="Emergency Person Name"
                    field={store.emergencyContactName}
                    placeholder=""
                    onlyAlphabets
                  />

                  <div className="space-y-2">
                    <label className="text-sm font-medium">
                      Emergenct Contact Relationship
                    </label>
                    <Observer>
                      {() => (
                        <Select
                          value={store.emergencyContactRelationship.value}
                          onValueChange={(value) =>
                            store.bggroup.set(value)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select relationship" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="parent">Parent</SelectItem>
                            <SelectItem value="spouse">Spouse</SelectItem>
                            <SelectItem value="sibling">Sibling</SelectItem>
                            <SelectItem value="child">Child</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </Observer>
                    <Observer>
                      {() =>
                        store.bggroup.error ? (
                          <p className="text-xs text-destructive mt-1">
                            {store.bggroup.error}
                          </p>
                        ) : null
                      }
                    </Observer>
                    <Observer>
                      {() =>
                        store.bggroup.value === "other" ? (
                          <div className="mt-2">
                            <TextField
                              label="Specify Relationship"
                              field={store.bggroup}
                              placeholder="Enter custom relationship"
                              required
                            />
                          </div>
                        ) : null
                      }
                    </Observer>
                  </div>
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
