import { Input } from "@/ui/components/input/input";
import { Button } from "@/ui/components/button/button";
import { useNavigate } from "react-router";
import { AuthCard, AuthLayout } from "../layout/auth-layout";

export default function OTPVerificationPage() {
  const navigate = useNavigate();

  const handleVerify = () => {
    navigate("/reset-password"); // ✅ Redirect after successful OTP
  };

  const handleResend = () => {
    alert("OTP resent successfully!");
  };

  return (
    <AuthLayout>
      <AuthCard>
        <div className="p-6 w-[400px] h-[450px] flex flex-col justify-between">
          <div>
            <div className="mb-6 text-start">
              <h1 className="text-xl font-extrabold tracking-tight">OTP Verification</h1>
              <p className="text-base text-secondary">Enter the 6-digit OTP sent to your email</p>
            </div>

            {/* OTP Boxes */}
            <div className="flex justify-between mb-6">
              {[...Array(6)].map((_, index) => (
                <Input
                  key={index}
                  type="text"
                  maxLength={1}
                  className="w-12 h-12 text-center text-lg font-semibold rounded-lg"
                />
              ))}
            </div>

            {/* Resend OTP Section */}
            <div className="text-left text-sm text-gray-600 mb-4">
              Didn’t get OTP?{" "}
              <Button
                variant="link"
                className="p-0 text-blue-600 hover:underline"
                onClick={handleResend}
              >
                Resend OTP
              </Button>
            </div>
          </div>

          {/* Verify Button */}
          <Button
            type="button"
            size="lg"
            className="w-full"
            onClick={handleVerify}
          >
            Verify OTP
          </Button>
        </div>
      </AuthCard>
    </AuthLayout>
  );
}
