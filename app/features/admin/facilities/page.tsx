import React from "react";
import { FacilitiesContext } from "./context";
import { FacilitiesStore } from "./store";
import { useForm } from "react-hook-form";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Label } from "@/ui/components/label";

import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/ui/components/select";
import { Field } from "@/ui/components/field";

export default function FacilitiesPage() {
    const storeRef = React.useRef<FacilitiesStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new FacilitiesStore();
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
       
        <FacilitiesContext.Provider value={storeRef.current}>
            <main className="max-w-7xl mx-auto p-6 space-y-6">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-strong">Facilities</h1>
                        <p className="text-secondary mt-1">View and manage all facilities</p>
                    </div>
                </div>
            
            <div className="w-full">
                <div className="max-w-4xl mx-auto bg-white p-6 rounded-2xl shadow">
                    {/* <h2 className="text-2xl font-semibold mb-6 text-gray-800">Facility Registration</h2> */}
                    <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-6">
                        {/* Row 1: Facility Name, Type, Logo */}
                    <div className="grid grid-cols-2 md:grid-cols-2 gap-4">
                        {/* Facility Name */}
                        <div>
                            <Field>
                                <Label>Facility Name</Label>
                                <Input
                                    {...register("facility_name", { required: "Facility name is required" })}
                                    placeholder="Rangadore Memorial Hospital"
                                />
                                {errors.facility_name && (
                                    <p className="text-red-500 text-sm">{errors.facility_name.message}</p>
                                )}
                            </Field>
                        </div>

                        {/* Facility Type */}
                        {/*
                        <div>
                             <Field>
                                <Label>Facility Type</Label>
                                <Select
                                    onValueChange={(value) =>
                                    register("facility_type").onChange({ target: { value } })
                                    }
                                    defaultValue="Hospital"
                                >
                                    <SelectTrigger>
                                    <SelectValue placeholder="Select Type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                    <SelectItem value="Clinic">Clinic</SelectItem>
                                    <SelectItem value="Hospital">Hospital</SelectItem>
                                    </SelectContent>
                                </Select>
                                {errors.facility_type && (
                                    <p className="text-red-500 text-sm">{errors.facility_type.message}</p>
                                )}
                            </Field> 
                        </div>*/}

                        {/* Facility Logo */}
                        <div>
                            <Field>
                                <Label>Facility Logo</Label>
                                <Input type="file" accept="image/*" {...register("facility_logo")} />
                            </Field>
                        </div>
                    </div>

                    {/* Address Fields */}
                    <div className="grid grid-cols-2 md:grid-cols-2 gap-4">
                        <div>
                            <Field>
                                <Label>Address Line 1</Label>
                                <Input
                                {...register("address_line1", { required: "Address is required" })}
                                placeholder="123 MG Road"
                                />
                                {errors.address_line1 && (
                                <p className="text-red-500 text-sm">{errors.address_line1.message}</p>
                                )}
                            </Field>
                        </div>
                        <div>
                            <Field>
                                <Label>Address Landmark</Label>
                                <Input {...register("address_landmark")} placeholder="Opp. Metro Station" />
                            </Field>
                        </div>
                    </div>

                    {/* Row 2: City, State, Pincode */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <Field>
                                <Label>City</Label>
                                <Input
                                    {...register("city", { required: "City is required" })}
                                    placeholder="Bangalore"
                                />
                                {errors.city && (
                                    <p className="text-red-500 text-sm">{errors.city.message}</p>
                                )}
                            </Field>
                        </div>

                        <div>
                            <Field>
                                <Label>State</Label>
                                <Input
                                    {...register("state", { required: "State is required" })}
                                    placeholder="Karnataka"
                                />
                                {errors.state && (
                                    <p className="text-red-500 text-sm">{errors.state.message}</p>
                                )}
                            </Field>
                        </div>

                        <div>
                            <Field>
                                <Label>Pincode</Label>
                                <Input
                                    {...register("pincode", {
                                    required: "Pincode is required",
                                    pattern: { value: /^[0-9]{6}$/, message: "Invalid pincode" },
                                    })}
                                    placeholder="560001"
                                />
                                {errors.pincode && (
                                    <p className="text-red-500 text-sm">{errors.pincode.message}</p>
                                )}
                            </Field>
                        </div>
                    </div>

                    {/* Country */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <Field>
                                <Label>Country</Label>
                                <Input {...register("country")} placeholder="India" />
                            </Field>
                        </div>
                        <div>
                            <Field>
                                <Label>Contact Number</Label>
                                <Input
                                {...register("contact_number", {
                                    pattern: { value: /^[0-9+\-\s]{10,15}$/, message: "Invalid contact number" },
                                })}
                                placeholder="+91-9876543210"
                                />
                                {errors.contact_number && (
                                <p className="text-red-500 text-sm">{errors.contact_number.message}</p>
                                )}
                            </Field>
                        </div>

                        <div>
                            <Field>
                                <Label>Email</Label>
                                <Input
                                {...register("email", {
                                    pattern: { value: /^\S+@\S+$/i, message: "Invalid email" },
                                })}
                                placeholder="abc@gmail.com"
                                />
                                {errors.email && (
                                <p className="text-red-500 text-sm">{errors.email.message}</p>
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
                                value: /^(https?:\/\/)?([\w\-]+\.)+[a-z]{2,}(\/\S*)?$/,
                                message: "Invalid URL",
                                },
                            })}
                            placeholder="https://rangadorememorialhospital.com"
                            />
                            {errors.website && (
                            <p className="text-red-500 text-sm">{errors.website.message}</p>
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
                                register("is_active").onChange({ target: { value } })
                            }
                            defaultValue="Active"
                            >
                            <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Active">Active</SelectItem>
                                <SelectItem value="Inactive">Inactive</SelectItem>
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
                            <p className="text-red-500 text-sm">{errors.inactive_reason.message}</p>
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
    </main>
</FacilitiesContext.Provider>
    );
}