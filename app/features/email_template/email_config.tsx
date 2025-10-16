import React, { useState } from "react";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Label } from "@/ui/components/label";
import { Card, CardContent } from "@/ui/components/card";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { toast } from "sonner";
import { Mail } from "lucide-react";

type EncryptionType = "SSL" | "TLS" | "None";

interface EmailConfig {
  host: string;
  port: string;
  email: string;
  username: string;
  password: string;
  encryption: EncryptionType;
}

const initialConfig: EmailConfig = {
  host: "",
  port: "587",
  email: "",
  username: "",
  password: "",
  encryption: "TLS",
};

const EmailConfigurationForm: React.FC = () => {
  const [config, setConfig] = useState<EmailConfig>(initialConfig);
  const [errors, setErrors] = useState<Partial<Record<keyof EmailConfig, string>>>({});
  const [isTested, setIsTested] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (field: keyof EmailConfig, value: string) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prevErrors) => {
        const updatedErrors = { ...prevErrors };
        delete updatedErrors[field];
        return updatedErrors;
      });
    }
    if (field !== "password") setIsTested(false); // Reset test success if any config (except password) changes
  };

  const validateEmailConfig = (data: EmailConfig): Partial<Record<keyof EmailConfig, string>> => {
    const trimmedData = {
      ...data,
      host: data.host.trim(),
      port: data.port.trim(),
      email: data.email.trim(),
      username: data.username.trim(),
    };

    const newErrors: Partial<Record<keyof EmailConfig, string>> = {};

    // Host validation
    const hostnameRegex = /^[a-zA-Z0-9.-]+$/;
    if (!trimmedData.host) {
      newErrors.host = "SMTP host is required.";
    } else if (!hostnameRegex.test(trimmedData.host)) {
      newErrors.host = "Invalid hostname format.";
    }

    // Port validation
    const portNumber = Number(trimmedData.port);
    if (!trimmedData.port || isNaN(portNumber) || portNumber < 1 || portNumber > 65535) {
      newErrors.port = "Enter a valid port between 1 and 65535.";
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmedData.email || !emailRegex.test(trimmedData.email)) {
      newErrors.email = "Enter a valid email address.";
    }

    // Username
    if (!trimmedData.username) newErrors.username = "SMTP username is required.";

    // Password
    if (!data.password) {
      newErrors.password = "SMTP password is required.";
    } else if (data.password.length < 6) {
      newErrors.password = "Password should be at least 6 characters.";
    }

    return newErrors;
  };

  const validateForm = (): boolean => {
    const validationErrors = validateEmailConfig(config);
    setErrors(validationErrors);
    return Object.keys(validationErrors).length === 0;
  };

  const handleTestConfiguration = async () => {
    if (!validateForm()) return;

    setIsTesting(true);
    try {
      // Simulate API call
      await new Promise((res) => setTimeout(res, 1500));

      toast.success("Test email sent successfully!");
      setIsTested(true);
    } catch (error: any) {
      toast.error(error?.message || "Failed to test configuration.");
      setIsTested(false);
    } finally {
      setIsTesting(false);
    }
  };

  const handleSaveSettings = async () => {
    if (!isTested) {
      toast.error("Please test the configuration before saving.");
      return;
    }

    if (!validateForm()) return;

    setIsSaving(true);
    try {
      // Simulate API call
      await new Promise((res) => setTimeout(res, 1000));

      toast.success("Configuration saved successfully!");
    } catch (error: any) {
      toast.error(error?.message || "Failed to save configuration.");
    } finally {
      setIsSaving(false);
    }
  };

  const portWarning = (() => {
    if (config.encryption === "SSL" && config.port !== "465") {
      return "SSL typically uses port 465.";
    }
    if (config.encryption === "TLS" && config.port !== "587") {
      return "TLS typically uses port 587.";
    }
    if (config.encryption === "None" && config.port === "465") {
      return "Port 465 usually requires SSL encryption.";
    }
    return null;
  })();

  return (
    <div className="w-full">
      <AdminHeaderContainer>
        <AdminPageTitle title="Email Configuration" icon={Mail} />
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={handleTestConfiguration} disabled={isTesting}>
            {isTesting ? "Testing..." : "Test Configuration"}
          </Button>
          <Button
            onClick={handleSaveSettings}
            disabled={!isTested || isSaving}
            title={!isTested ? "Test configuration before saving" : ""}
          >
            {isSaving ? "Saving..." : "Save Configuration"}
          </Button>
        </div>
      </AdminHeaderContainer>

      <AdminScrollableContainer className="p-6">
        <Card className="shadow-sm border border-gray-200 rounded-xl w-full max-w-4xl mx-auto">
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { label: "SMTP Host", id: "host", placeholder: "smtp.example.com" },
                { label: "Port", id: "port", placeholder: "587", type: "number" },
                { label: "Email Address", id: "email", placeholder: "noreply@example.com" },
                { label: "Username", id: "username", placeholder: "SMTP username" },
                { label: "Password", id: "password", placeholder: "SMTP password", type: "password" },
              ].map(({ label, id, placeholder, type = "text" }) => (
                <div key={id}>
                  <Label htmlFor={id}>{label}</Label>
                  <Input
                    id={id}
                    type={type}
                    value={(config as any)[id]}
                    onChange={(e) => handleChange(id as keyof EmailConfig, e.target.value)}
                    placeholder={placeholder}
                    className="mt-1"
                  />
                  {errors[id as keyof EmailConfig] && (
                    <p className="text-destructive text-sm mt-1">
                      {errors[id as keyof EmailConfig]}
                    </p>
                  )}
                  {id === "port" && portWarning && (
                    <p className="text-sm text-yellow-600 mt-1">{portWarning}</p>
                  )}
                </div>
              ))}

              {/* Encryption Dropdown */}
              <div>
                <Label htmlFor="encryption">Encryption</Label>
                <select
                  id="encryption"
                  className="w-full mt-1 px-3 py-2 border rounded-md border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
                  value={config.encryption}
                  onChange={(e) =>
                    handleChange("encryption", e.target.value as EncryptionType)
                  }
                >
                  <option value="SSL">SSL (Port 465)</option>
                  <option value="TLS">TLS (Port 587)</option>
                  <option value="None">None</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>
      </AdminScrollableContainer>
    </div>
  );
};

export default EmailConfigurationForm;
