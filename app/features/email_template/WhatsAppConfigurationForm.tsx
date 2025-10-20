import React, { useState } from "react";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Label } from "@/ui/components/label";
import { Card, CardContent } from "@/ui/components/card";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { toast } from "sonner";
import { MessageCircle } from "lucide-react";

interface WhatsAppConfig {
  provider: string;
  apiToken: string;
  senderNumber: string;
  testRecipientNumber: string;
}

const initialWhatsAppConfig: WhatsAppConfig = {
  provider: "",
  apiToken: "",
  senderNumber: "",
  testRecipientNumber: "",
};

const WhatsAppConfigurationForm: React.FC = () => {
  const [config, setConfig] = useState(initialWhatsAppConfig);
  const [errors, setErrors] = useState<Partial<Record<keyof WhatsAppConfig, string>>>({});
  const [isTested, setIsTested] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = (field: keyof WhatsAppConfig, value: string) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      const newErrors = { ...errors };
      delete newErrors[field];
      setErrors(newErrors);
    }
    setIsTested(false);
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof WhatsAppConfig, string>> = {};

    if (!config.provider) newErrors.provider = "Provider is required.";
    if (!config.apiToken) newErrors.apiToken = "API Token is required.";
    if (!config.senderNumber || !/^\+\d{10,15}$/.test(config.senderNumber)) {
      newErrors.senderNumber = "Valid sender number required.";
    }
    if (!config.testRecipientNumber || !/^\+\d{10,15}$/.test(config.testRecipientNumber)) {
      newErrors.testRecipientNumber = "Valid test recipient number required.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleTestConfiguration = async () => {
    if (!validate()) return;
    setIsTesting(true);
    try {
      await new Promise((res) => setTimeout(res, 1500));
      toast.success("WhatsApp test message sent!");
      setIsTested(true);
    } catch {
      toast.error("Failed to test WhatsApp configuration.");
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
      toast.success("WhatsApp Configuration saved!");
    } catch {
      toast.error("Failed to save WhatsApp configuration.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full">
      <AdminHeaderContainer>
        <AdminPageTitle title="WhatsApp Configuration" icon={MessageCircle} />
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
                { id: "apiToken", label: "API Token", placeholder: "API token here" },
                { id: "senderNumber", label: "Sender Number", placeholder: "+1234567890" },
                { id: "testRecipientNumber", label: "Test Recipient Number", placeholder: "+0987654321" },
              ].map(({ id, label, placeholder }) => (
                <div key={id}>
                  <Label htmlFor={id}>{label}</Label>
                  <Input
                    id={id}
                    value={(config as any)[id]}
                    onChange={(e) => handleChange(id as keyof WhatsAppConfig, e.target.value)}
                    placeholder={placeholder}
                    className="mt-1"
                  />
                  {errors[id as keyof WhatsAppConfig] && (
                    <p className="text-destructive text-sm mt-1">
                      {errors[id as keyof WhatsAppConfig]}
                    </p>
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

export default WhatsAppConfigurationForm;
