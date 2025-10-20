import React from "react";
import { useNavigate } from "react-router";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/ui/components/input-group/input-group";
import { Button } from "@/ui/components/button/button";
import { Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { AuthCard, AuthLayout } from "../layout/auth-layout";
import { Field, FieldLabel } from "@/ui/components/field/field";
import { validateEmail } from "@/domain/validation/email-validation";
import { ForgotPasswordProvider, useForgotPassword } from "./context";

interface ForgotPasswordFormValues {
  email: string;
}

function ForgotPasswordForm() {
  const navigate = useNavigate();
  const { email, setEmail, error, setError, loading, setLoading } = useForgotPassword();

  const { register, handleSubmit, formState: { errors } } = useForm<ForgotPasswordFormValues>({
    defaultValues: { email },
    mode: "onChange"
  });

  const onSubmit = async (data: ForgotPasswordFormValues) => {
    setLoading(true);
    setError("");

    // Simulate API call
    await new Promise((r) => setTimeout(r, 1000));

    const userExists = data.email === "test@example.com"; // replace with real API

    if (!userExists) {
      setError("This account does not exist");
      setLoading(false);
      return;
    }

    setEmail(data.email);
    setLoading(false);
    navigate("/email-sent", { state: { email: data.email } });
  };

  return (
    <AuthCard>
      <div className="p-4 sm:p-6 w-full max-w-md flex flex-col justify-start gap-6 mx-auto">
        <div className="text-start">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">Forgot Password</h1>
          <p className="text-base text-secondary">Enter your email to reset your password</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 mt-2">
          <Field>
            <FieldLabel htmlFor="inputEmail" className="font-medium text-default text-sm">Email</FieldLabel>
            <InputGroup>
              <InputGroupAddon>
                <Mail className="w-4 h-4" />
              </InputGroupAddon>
              <InputGroupInput
                id="inputEmail"
                autoComplete="username"
                placeholder="enter your email address"
                type="email"
                className="ps-10"
                aria-invalid={!!errors.email || undefined}
                {...register("email", {
                  validate: (value) => validateEmail({ value }) || true,
                   onChange: (e) => {
      setError(""); // Clear "This account does not exist" when user types
    }

                })}
              />
            </InputGroup>
            {(errors.email || error) && (
              <span className="text-xs text-red-600 mt-1">
                {errors.email?.message || error}
              </span>
            )}
          </Field>

          <Button type="submit" size="lg" className="w-full mt-4" disabled={loading}>
            {loading ? "Processing..." : "Send Reset Link"}
          </Button>
          {/* Back to Login button */}
  <div className="text-center mt-4">
    <button
      type="button"
      onClick={() => navigate("/admin-login")}
      className="text-primary font-medium hover:underline text-sm"
    >
      Back to Login
    </button>
  </div>
        </form>
      </div>
    </AuthCard>
  );
}

export default function ForgotPasswordPage() {
  return (
    <ForgotPasswordProvider>
      <AuthLayout>
        <ForgotPasswordForm />
      </AuthLayout>
    </ForgotPasswordProvider>
  );
}
