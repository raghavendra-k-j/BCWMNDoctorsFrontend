import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import {
  AdminPageHeaderBar,
  AdminTitleGroup,
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import {
  AdminPageCrumb,
  AdminPageCrumbSeparator,
} from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { adminPatientsListRoute } from "@/features/shared/routes/admin-routes";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/components/select/select";
import { TextField } from "@/ui/components/text-field";
import { TextAreaField } from "@/ui/components/textarea-field/textarea-field";
import { UserPlus, Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { AdminNewPatientContext, useAdminNewPatientStore } from "./context";
import { AdminNewPatientStore } from "./store";
import { DetailPanelCard } from "@/features/shared/components/card/detail-panel-card";
import { Label } from "@/ui/components/label";
import { Field } from "@/ui/components/field";
import { Input } from "@/ui/components/input";
import { Textarea } from "@/ui/components/textarea";

export default function AdminNewPatientPage() {
  const storeRef = useRef<AdminNewPatientStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = new AdminNewPatientStore();
  }
  return (
    <AdminNewPatientContext.Provider value={storeRef.current}>
      <PageInner />
    </AdminNewPatientContext.Provider>
  );
}

type NewPatientFormValues = {
  hospitalName: string;
  fullName: string;
  dateOfBirth: string;
  mobile: string;
  email: string;
  city: string;
  state: string;
  country: string;
  address?: string;
  whatsapp?: string;
  emergencyPhone?: string;
  contactName?: string;
  relationship?: string;
};

function PageInner() {
  const store = useAdminNewPatientStore();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<NewPatientFormValues>({
    mode: "onBlur",
  });

  const [relationship, setRelationship] = useState("");

  const onSubmit = (data: NewPatientFormValues) => {
    console.log("Submitted Data:", data);
    store.submitForm();
    alert("Data saved successfully!");
    reset();
    setRelationship("");
  };

  return (
    <AdminFixedMain asChild>
      <form onSubmit={handleSubmit(onSubmit)}>
        <AdminPageHeaderBar>
          <AdminTitleGroup>
            <AdminPageCrumb
              title="Patients"
              variant="inactive"
              to={adminPatientsListRoute}
              icon={Users}
            />
            <AdminPageCrumbSeparator />
            <AdminPageCrumb
              title="New Patient"
              variant="active"
              icon={UserPlus}
            />
          </AdminTitleGroup>
          <Observer>
            {() => (
              <SaveButton
                text={
                  store.submitState.isLoading ? "Saving..." : "Save Patient"
                }
                type="submit"
                loading={store.submitState.isLoading}
                disabled={store.submitState.isLoading}
              />
            )}
          </Observer>
        </AdminPageHeaderBar>

        <AdminScrollableContainer className="px-6 py-6">
          <NewPatientForm
            register={register}
            errors={errors}
            relationship={relationship}
            setRelationship={setRelationship}
          />
        </AdminScrollableContainer>
      </form>
    </AdminFixedMain>
  );
}

function FormSection({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <DetailPanelCard>
      <div className={`${className}`}>{children}</div>
    </DetailPanelCard>
  );
}

function NewPatientForm({
  register,
  errors,
  relationship,
  setRelationship,
}: any) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left Side */}
      <div className="lg:col-span-2">
        <FormSection>
          <div className="p-6 space-y-6">
            <h3 className="text-base font-semibold mb-4">
              Patient Information
            </h3>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                <div className="md:col-span-2">
                  <Field>
                    <Label>
                      Hospital Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      {...register("hospitalName", {
                        required: "Hospital name is required",
                      })}
                    />
                    {errors.hospitalName && (
                      <p className="text-xs text-red-500 mt-1">
                        {errors.hospitalName.message}
                      </p>
                    )}
                  </Field>
                </div>
                <div className="md:col-span-4">
                  <Field>
                    <Label>
                      Full Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      {...register("fullName", {
                        required: "Full name is required",
                      })}
                    />
                    {errors.fullName && (
                      <p className="text-xs text-red-500 mt-1">
                        {errors.fullName.message}
                      </p>
                    )}
                  </Field>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Field>
                  <Label>
                    Date of Birth <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="date"
                    {...register("dateOfBirth", {
                      required: "Date of birth is required",
                    })}
                  />
                  {errors.dateOfBirth && (
                    <p className="text-xs text-red-500 mt-1">
                      {errors.dateOfBirth.message}
                    </p>
                  )}
                </Field>

                <Field>
                  <Label>
                    Mobile Number <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    {...register("mobile", {
                      required: "Mobile number is required",
                      pattern: {
                        value: /^[0-9]{10}$/,
                        message: "Enter a valid 10-digit number",
                      },
                    })}
                  />
                  {errors.mobile && (
                    <p className="text-xs text-red-500 mt-1">
                      {errors.mobile.message}
                    </p>
                  )}
                </Field>

                <Field>
                  <Label>WhatsApp (optional)</Label>
                  <Input {...register("whatsapp")} />
                </Field>
              </div>

              <Field>
                <Label>
                  Email Address <span className="text-destructive">*</span>
                </Label>
                <Input
                  type="email"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Invalid email format",
                    },
                  })}
                />
                {errors.email && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.email.message}
                  </p>
                )}
              </Field>

              <Field>
                <Label>
                  Address <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  rows={2}
                  className="resize-none"
                  {...register("address", {
                    required: "Address is required",
                  })}
                />
                {errors.address && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.address.message}
                  </p>
                )}
              </Field>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Field>
                  <Label>
                    City <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    {...register("city", {
                      required: "City is required",
                    })}
                  />
                  {errors.city && (
                    <p className="text-xs text-red-500 mt-1">
                      {errors.city.message}
                    </p>
                  )}
                </Field>

                <Field>
                  <Label>
                    State <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    {...register("state", {
                      required: "State is required",
                    })}
                  />
                  {errors.state && (
                    <p className="text-xs text-red-500 mt-1">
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
                    <p className="text-xs text-red-500 mt-1">
                      {errors.country.message}
                    </p>
                  )}
                </Field>
              </div>
            </div>
          </div>
        </FormSection>
      </div>

      {/* Right Side */}
      <div className="lg:col-span-1">
        <FormSection>
          <div className="p-6 space-y-4">
            <h3 className="text-base font-semibold mb-4">Emergency Contact</h3>

            <Field>
              <Label>Phone Number</Label>
              <Input {...register("emergencyPhone")} />
            </Field>

            <Field>
              <Label>Contact Name</Label>
              <Input {...register("contactName")} />
            </Field>

            <div className="space-y-2">
              <label className="text-sm font-medium">Relationship</label>
              <Select
                value={relationship}
                onValueChange={(value) => setRelationship(value)}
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

              {relationship === "other" && (
                <Field>
                  <Label>Specify Relationship</Label>
                  <Input {...register("relationship")} />
                </Field>
              )}
            </div>
          </div>
        </FormSection>
      </div>
    </div>
  );
}
