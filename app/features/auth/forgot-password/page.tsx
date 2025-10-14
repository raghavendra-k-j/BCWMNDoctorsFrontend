import React from "react";
import { useNavigate } from "react-router";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/ui/components/input-group/input-group";
import { Button } from "@/ui/components/button/button";
import { Mail } from "lucide-react";
import Error_Msg from "@/ui/components/Error_Message/Error_Msg";
import { useForm } from "react-hook-form";
import { AuthCard, AuthLayout } from "../layout/auth-layout";

interface FormData {
  email: string;
}

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    mode: "onChange",
  });

  const onSubmit = (data: FormData) => {
    navigate("/otp-verification");
  };

  return (
    <AuthLayout>
      <AuthCard>
        <div className="p-6 w-[400px] h-[450px] flex flex-col justify-between">
          {/* Header */}
          <div>
            <div className="mb-6 text-start">
              <h1 className="text-xl font-extrabold tracking-tight">Forgot Password</h1>
              <p className="text-base text-secondary">
                Enter your email to reset your password
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
              <InputGroup>
                <InputGroupAddon>
                  <Mail className="w-4 h-4" />
                </InputGroupAddon>
                <InputGroupInput
                  placeholder="Enter your Email Address"
                  type="email"
                  className="ps-10"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: "Please enter a valid email address",
                    },
                  })}
                />
              </InputGroup>
              {errors.email && <Error_Msg>{errors.email.message}</Error_Msg>}

              {/* Continue Button */}
              <Button type="submit" size="lg" className="w-full mt-4">
                Continue
              </Button>
            </form>
          </div>
        </div>
      </AuthCard>
    </AuthLayout>
  );
}
