import React, { useState } from "react";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Label } from "@/ui/components/label";
import { Card, CardContent } from "@/ui/components/card";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { toast } from "sonner";
import { Smartphone } from "lucide-react";

interface SMSConfig {
  provider: string;
  apiKey: string;
  senderId: string;
  phoneNumber: string;
}

const initialSMSConfig: SMSConfig = {
  provider: "",
  apiKey: "",
  senderId: "",
  phoneNumber: "",
};

const SMSConfigurationForm: React.FC = () => {
  const [config, setConfig] = useState<SMSConfig>(initialSMSConfig);
  const [errors, setErrors] = useState<Partial<Record<keyof SMSConfig, string>>>({});
  const [isTested, setIsTested] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (field: keyof SMSConfig, value: string) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      const newErrors = { ...errors };
      delete newErrors[field];
      setErrors(newErrors);
    }
    setIsTested(false);
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof SMSConfig, string>> = {};

    if (!config.provider) newErrors.provider = "Provider is required.";
    if (!config.apiKey) newErrors.apiKey = "API Key is required.";
    if (!config.senderId) newErrors.senderId = "Sender ID is required.";
    if (!config.phoneNumber || !/^\+\d{10,15}$/.test(config.phoneNumber)) {
      newErrors.phoneNumber = "Valid phone number required (e.g., +1234567890)";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleTestConfiguration = async () => {
    if (!validate()) return;
    setIsTesting(true);
    try {
      await new Promise((res) => setTimeout(res, 1500));
      toast.success("SMS test sent successfully!");
      setIsTested(true);
    } catch {
      toast.error("Failed to test SMS configuration.");
    } finally {
      setIsTesting(false);
    }
  };

  const handleSaveSettings = async () => {
    if (!isTested) {
      toast.error("Please test the configuration before saving.");
      return;
    }

    if (!validate()) return;
    setIsSaving(true);
    try {
      await new Promise((res) => setTimeout(res, 1000));
      toast.success("SMS Configuration saved!");
    } catch {
      toast.error("Failed to save SMS configuration.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full">
      <AdminHeaderContainer>
        <AdminPageTitle title="SMS Configuration" icon={Smartphone} />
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
        <Card className="shadow-sm border border-gray-200 rounded-xl w-full max-w-3xl mx-auto">
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { id: "provider", label: "Provider", placeholder: "e.g., Twilio" },
                { id: "apiKey", label: "API Key", placeholder: "Your API key" },
                { id: "senderId", label: "Sender ID", placeholder: "e.g., MYAPP" },
                { id: "phoneNumber", label: "Test Phone Number", placeholder: "+1234567890" },
              ].map(({ id, label, placeholder }) => (
                <div key={id}>
                  <Label htmlFor={id}>{label}</Label>
                  <Input
                    id={id}
                    value={(config as any)[id]}
                    onChange={(e) => handleChange(id as keyof SMSConfig, e.target.value)}
                    placeholder={placeholder}
                    className="mt-1"
                  />
                  {errors[id as keyof SMSConfig] && (
                    <p className="text-destructive text-sm mt-1">{errors[id as keyof SMSConfig]}</p>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </AdminScrollableContainer>
    </div>
  );
};

export default SMSConfigurationForm;
