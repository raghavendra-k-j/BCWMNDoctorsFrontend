<<<<<<< HEAD
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { adminHomeRoute } from "@/features/shared/routes/admin-routes";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select/select";
import { TextField } from "@/ui/components/text-field";
import { TextAreaField } from "@/ui/components/textarea-field/textarea-field";
import { UserRoundCog } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { FacilitiesContext, useFacilitiesStore } from "./context";
import { FacilitiesStore } from "./store";

export default function FacilitiesPage() {
    const storeRef = useRef<FacilitiesStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new FacilitiesStore();
    }
    return (
        <FacilitiesContext.Provider value={storeRef.current}>
            <PageInner />
        </FacilitiesContext.Provider>
    );
}

function PageInner() {
    const store = useFacilitiesStore();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        store.submitForm();
    };

    return (
        <AdminFixedMain asChild>
            <form onSubmit={handleSubmit}>
                <AdminPageHeaderBar>
                    <AdminTitleGroup>
                        <AdminPageCrumb
                            title="Facilities"
                            variant="inactive"
                            to={adminHomeRoute}
                            icon={UserRoundCog}
                        />
                        <AdminPageCrumbSeparator />
                        <AdminPageCrumb
                            title="New Facility"
                            variant="active"
                            icon={UserRoundCog}
                        />
                    </AdminTitleGroup>
                    <Observer>
                        {() => (
                            <SaveButton
                                text={store.submitState.isLoading ? "Saving..." : "Save Facility"}
                                type="submit"
                                loading={store.submitState.isLoading}
                                disabled={store.submitState.isLoading}
                            />
                        )}
                    </Observer>
                </AdminPageHeaderBar>

                <AdminScrollableContainer className="px-6 py-6">
                    <Observer>
                        {() => <FacilityForm />}
                    </Observer>
                </AdminScrollableContainer>
            </form>
        </AdminFixedMain>
    );
}

function FormSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={`bg-white rounded-xl border border-gray-200 shadow-sm ${className}`}>
            {children}
        </div>
    );
}

function FacilityForm() {
    const store = useFacilitiesStore();

    return (
        <div className="">
            <FormSection>
                <div className="p-6 space-y-6">
                    {/* Facility Information */}
                    <div>
                        <h3 className="text-base font-semibold text-gray-900 mb-4">Facility Information</h3>
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <TextField
                                    label="Facility Name"
                                    required
                                    field={store.facilityName}
                                    placeholder="Rangadore Memorial Hospital"
                                />
                                <Observer>
                                    {() => (
                                        <div>
                                            <label className="text-sm font-medium text-gray-700">Facility Type</label>
                                            <Select
                                                value={store.facilityType.value}
                                                onValueChange={(value) => store.facilityType.set(value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select facility type" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Clinic">Clinic</SelectItem>
                                                    <SelectItem value="Hospital">Hospital</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <Observer>
                                                {() => store.facilityType.error ? (
                                                    <p className="text-xs text-red-600 mt-1">{store.facilityType.error}</p>
                                                ) : null}
                                            </Observer>
                                        </div>
                                    )}
                                </Observer>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-gray-700">Facility Logo</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => store.setFacilityLogo(e.target.files)}
                                    className="mt-1 block w-full"
                                />
                            </div>
=======
import React, { useEffect } from "react";
import { FacilitiesContext, useFacilitiesStore } from "./context";
import { FacilitiesStore } from "./store";
import { useForm } from "react-hook-form";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Label } from "@/ui/components/label";
import { Textarea } from "@/ui/components/textarea";

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/ui/components/select";
import { Field } from "@/ui/components/field";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { SearchInput } from "@/ui/components/search-input";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { UserRoundCog } from "lucide-react";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { appEnv } from "@/core/config/app-env";
import { Observer } from "mobx-react-lite";

function PageInner() {
  const store = useFacilitiesStore();

  useEffect(() => {
    store.loadFacilityDetail();
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FacilityFormValues>({
    defaultValues: {
      is_active: "Active",
      country: "India",
    },
  });

  const isActive = watch("is_active");

  const onSubmit = (data: FacilityFormValues) => {
    console.log("Facility Data:", data);
  };

  return (
    <AdminFixedMain>
      <Observer>
        {() => {
          if (store.facilityDetailsState.isLoaded) {
            return (
              <>
                <div>
                  <AdminHeaderContainer>
                    <AdminPageTitle title="Facilities" icon={UserRoundCog} />
                    <div className="flex items-center gap-3">
                      <SaveButton text="Save User" />
                    </div>
                  </AdminHeaderContainer>
                </div>

                <div className="w-full mt-2">
                  <div className="max-w-4xl mx-auto bg-white p-6 rounded-2xl shadow">
                    {/* <h2 className="text-2xl font-semibold mb-6 text-gray-800">Facility Registration</h2> */}
                    <form
                      onSubmit={handleSubmit(onSubmit)}
                      className="grid grid-cols-1 gap-6"
                    >
                      {/* Row 1: Facility Name, Type, Logo */}
                      <div className="grid grid-cols-2 md:grid-cols-2 gap-4">
                        {/* Facility Name */}
                        <div>
                          <Field>
                            <Label>
                              Facility Name{" "}
                              <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              {...register("facility_name", {
                                required: "Facility name is required",
                              })}
                              placeholder="Rangadore Memorial Hospital"
                            />
                            {errors.facility_name && (
                              <p className="text-red-500 text-sm">
                                {errors.facility_name.message}
                              </p>
                            )}
                          </Field>
                        </div>

                        {/* Facility Logo */}
                        <div>
                          <Field>
                            <Label>Facility Logo</Label>
                            <Input
                              type="file"
                              accept="image/*"
                              {...register("facility_logo")}
                            />
                          </Field>
                        </div>
                      </div>

                      {/* Address Fields */}
                      <div className="grid grid-cols-2 md:grid-cols-2 gap-4">
                        <div>
                          <Field>
                            <Label>
                              Address Line 1{" "}
                              <span className="text-red-500">*</span>
                            </Label>
                            <Textarea
                              {...register("address_line1", {
                                required: "Address is required",
                              })}
                              placeholder="123 MG Road"
                              rows={2} // you can adjust number of rows as needed
                            />
                            {errors.address_line1 && (
                              <p className="text-red-500 text-sm">
                                {errors.address_line1.message}
                              </p>
                            )}
                          </Field>
                        </div>
                        <div>
                          <Field>
                            <Label>Address Landmark</Label>
                            <Input
                              {...register("address_landmark")}
                              placeholder="Opp. Metro Station"
                            />
                          </Field>
>>>>>>> 61f8e3ab1a58158cfc98ca90c803ff995dd38b35
                        </div>
                      </div>

<<<<<<< HEAD
                    {/* Address Information */}
                    <div>
                        <h3 className="text-base font-semibold text-gray-900 mb-4">Address Information</h3>
                        <div className="space-y-4">
                            <TextAreaField
                                label="Address Line 1"
                                required
                                field={store.addressLine1}
                                placeholder="123 MG Road"
                            />
                            <TextField
                                label="Address Landmark"
                                field={store.addressLandmark}
                                placeholder="Opp. Metro Station"
                            />

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <TextField
                                    label="City"
                                    required
                                    field={store.city}
                                    placeholder="Bangalore"
                                />
                                <TextField
                                    label="State"
                                    required
                                    field={store.state}
                                    placeholder="Karnataka"
                                />
                                <TextField
                                    label="Pincode"
                                    required
                                    field={store.pincode}
                                    placeholder="560001"
                                />
                                <TextField
                                    label="Country"
                                    required
                                    field={store.country}
                                    placeholder="India"
                                />
                            </div>
=======
                      {/* Row 2: City, State, Pincode */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <Field>
                            <Label>
                              City <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              {...register("city", {
                                required: "City is required",
                              })}
                              placeholder="Bangalore"
                            />
                            {errors.city && (
                              <p className="text-red-500 text-sm">
                                {errors.city.message}
                              </p>
                            )}
                          </Field>
                        </div>

                        <div>
                          <Field>
                            <Label>
                              State <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              {...register("state", {
                                required: "State is required",
                              })}
                              placeholder="Karnataka"
                            />
                            {errors.state && (
                              <p className="text-red-500 text-sm">
                                {errors.state.message}
                              </p>
                            )}
                          </Field>
                        </div>

                        <div>
                          <Field>
                            <Label>
                              Pincode <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              {...register("pincode", {
                                required: "Pincode is required",
                                pattern: {
                                  value: /^[0-9]{6}$/,
                                  message: "Invalid pincode",
                                },
                              })}
                              placeholder="560001"
                            />
                            {errors.pincode && (
                              <p className="text-red-500 text-sm">
                                {errors.pincode.message}
                              </p>
                            )}
                          </Field>
>>>>>>> 61f8e3ab1a58158cfc98ca90c803ff995dd38b35
                        </div>
                      </div>

<<<<<<< HEAD
                    {/* Contact Information */}
                    <div>
                        <h3 className="text-base font-semibold text-gray-900 mb-4">Contact Information</h3>
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <TextField
                                    label="Contact Number"
                                    field={store.contactNumber}
                                    placeholder="+91-9876543210"
                                />
                                <TextField
                                    label="Email"
                                    field={store.email}
                                    placeholder="abc@gmail.com"
                                    type="email"
                                />
                                <TextField
                                    label="Website"
                                    field={store.website}
                                    placeholder="https://rangadorememorialhospital.com"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Status */}
                    <div>
                        <h3 className="text-base font-semibold text-gray-900 mb-4">Status</h3>
                        <div className="space-y-4">
                            <Observer>
                                {() => (
                                    <div>
                                        <label className="text-sm font-medium text-gray-700">Status</label>
                                        <Select
                                            value={store.isActive.value}
                                            onValueChange={(value) => store.isActive.set(value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Active">Active</SelectItem>
                                                <SelectItem value="Inactive">Inactive</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <Observer>
                                            {() => store.isActive.error ? (
                                                <p className="text-xs text-red-600 mt-1">{store.isActive.error}</p>
                                            ) : null}
                                        </Observer>
                                    </div>
                                )}
                            </Observer>

                            <Observer>
                                {() => store.isActive.value === "Inactive" ? (
                                    <TextField
                                        label="Inactive Reason"
                                        required
                                        field={store.inactiveReason}
                                        placeholder="Reason for inactivation"
                                    />
                                ) : null}
                            </Observer>
                        </div>
                    </div>
                </div>
            </FormSection>
        </div>
    );
}
=======
                      {/* Country */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <Field>
                            <Label>
                              Country <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              {...register("country")}
                              placeholder="India"
                            />
                          </Field>
                        </div>
                        <div>
                          <Field>
                            <Label>
                              Contact Number{" "}
                              <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              {...register("contact_number", {
                                pattern: {
                                  value: /^[0-9+\-\s]{10,15}$/,
                                  message: "Invalid contact number",
                                },
                              })}
                              placeholder="+91-9876543210"
                            />
                            {errors.contact_number && (
                              <p className="text-red-500 text-sm">
                                {errors.contact_number.message}
                              </p>
                            )}
                          </Field>
                        </div>

                        <div>
                          <Field>
                            <Label>
                              Email <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              {...register("email", {
                                pattern: {
                                  value: /^\S+@\S+$/i,
                                  message: "Invalid email",
                                },
                              })}
                              placeholder="abc@gmail.com"
                            />
                            {errors.email && (
                              <p className="text-red-500 text-sm">
                                {errors.email.message}
                              </p>
                            )}
                          </Field>
                        </div>
                      </div>

                      {/* Contact Number */}

                      {/* Website */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <Field>
                            <Label>Website</Label>
                            <Input
                              {...register("website", {
                                pattern: {
                                  value:
                                    /^(https?:\/\/)?([\w\-]+\.)+[a-z]{2,}(\/\S*)?$/,
                                  message: "Invalid URL",
                                },
                              })}
                              placeholder="https://rangadorememorialhospital.com"
                            />
                            {errors.website && (
                              <p className="text-red-500 text-sm">
                                {errors.website.message}
                              </p>
                            )}
                          </Field>
                        </div>

                        {/* Email */}

                        {/* Status */}
                        <div>
                          <Field>
                            <Label>Status</Label>
                            <Select
                              onValueChange={(value) =>
                                register("is_active").onChange({
                                  target: { value },
                                })
                              }
                              defaultValue="Active"
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Active">Active</SelectItem>
                                <SelectItem value="Inactive">
                                  Inactive
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </Field>
                        </div>

                        {/* Inactive Reason */}
                        {isActive === "Inactive" && (
                          <div>
                            <Label>Inactive Reason</Label>
                            <Input
                              {...register("inactive_reason", {
                                required: "Reason required when inactive",
                              })}
                              placeholder="Reason for inactivation"
                            />
                            {errors.inactive_reason && (
                              <p className="text-red-500 text-sm">
                                {errors.inactive_reason.message}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                      {/* Submit */}
                      <div className="text-right mt-4">
                        <Button type="submit" className="px-6 py-2 rounded-lg">
                          Submit
                        </Button>
                      </div>
                    </form>
                  </div>
                </div>
              </>
            );
          } else if (store.facilityDetailsState.isLoading) {
            return <div>Loading</div>;
          } else if (store.facilityDetailsState.isError) {
            return <div>Error View</div>;
          }
          return null;
        }}
      </Observer>
    </AdminFixedMain>
  );
}

export default function FacilityDetailPage() {
  const storeRef = React.useRef<FacilitiesStore | null>(null);

  if (!storeRef.current) {
    storeRef.current = new FacilitiesStore({
      facilityId: appEnv.facilityId,
    });
  }

  return (
    <FacilitiesContext.Provider value={storeRef.current}>
      <PageInner />
    </FacilitiesContext.Provider>
  );
}

type FacilityFormValues = {
  facility_name: string;
  facility_type: "Clinic" | "Hospital";
  facility_logo?: FileList;
  address_line1: string;
  address_landmark?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  contact_number?: string;
  website?: string;
  email?: string;
  is_active: "Active" | "Inactive";
  inactive_reason?: string;
};
>>>>>>> 61f8e3ab1a58158cfc98ca90c803ff995dd38b35
