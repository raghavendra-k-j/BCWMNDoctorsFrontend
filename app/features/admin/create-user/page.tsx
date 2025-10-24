import { useRef } from "react";
import { AdminCreateUserContext, useAdminCreateUserStore } from "./context";
import { AdminCreateUserStore } from "./store";
import { useForm } from "react-hook-form";
import type { AdminCreateUserFormData } from "./types";
import { Input } from "@/ui/components/input";
import { Field, FieldError } from "@/ui/components/field";

export default function AdminCreateUser() {
    const storeRef = useRef<AdminCreateUserStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new AdminCreateUserStore();
    }

    return (
        <AdminCreateUserContext.Provider value={storeRef.current}>
            <PageInner />
        </AdminCreateUserContext.Provider>
    );
}

function PageInner() {
    console.log("Render AdminCreateUser PageInner");
    const store = useAdminCreateUserStore();
    const { register, handleSubmit, formState } = useForm<AdminCreateUserFormData>({
        mode: "onChange",
        reValidateMode: "onChange",
    });

    const onSubmit = (data: AdminCreateUserFormData) => {
        // handle user creation here
        console.log(data);
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)}>
            <Field>
                <Input
                    type="text"
                    {...register("name", {
                        required: { value: true, message: "Name is required" },
                        minLength: { value: 5, message: "Name must be at least 5 characters" },
                        maxLength: { value: 50, message: "Name must be at most 50 characters" }
                    })}
                />
                {formState.errors.name && (<FieldError>{formState.errors.name.message}</FieldError>)}
            </Field>
            <Field>
                <Input
                    type="email"
                    {...register("email", {
                        required: { value: true, message: "Email is required" },
                        minLength: { value: 5, message: "email must be at least 5 characters" },
                        maxLength: { value: 50, message: "email must be at most 50 characters" }
                    })}
                />
                {formState.errors.email && (<FieldError>{formState.errors.email.message}</FieldError>)}
            </Field>
            <button type="submit">Submit</button>
        </form>
    );
}
