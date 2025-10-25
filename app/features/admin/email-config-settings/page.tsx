import React, { useEffect } from "react";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Label } from "@/ui/components/label";
import { Card, CardContent } from "@/ui/components/card";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { toast } from "sonner";
import { Mail } from "lucide-react";
import { observer } from "mobx-react-lite";
import { useEmailConfigStore, EmailConfigProvider } from "./context";
import type { EmailConfig } from "@/domain/email-config-setting/models/email-config-model";

const EmailConfigurationForm: React.FC = observer(() => {
  const store = useEmailConfigStore();

  useEffect(() => {
    store.loadConfig();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const portWarning = (() => {
    if (store.config.encryption === "SSL" && store.config.port !== "465") {
      return "SSL typically uses port 465.";
    }
    if (store.config.encryption === "TLS" && store.config.port !== "587") {
      return "TLS typically uses port 587.";
    }
    if (store.config.encryption === "None" && store.config.port === "465") {
      return "Port 465 usually requires SSL encryption.";
    }
    return null;
  })();

  const handleTestConfiguration = async () => {
    const ok = await store.testConfig();
    if (ok) toast.success("Test email sent successfully!");
    else toast.error(store.lastError || "Failed to test configuration.");
  };

  const handleSaveSettings = async () => {
    const ok = await store.saveConfig();
    if (ok) toast.success("Configuration saved successfully!");
    else toast.error(store.lastError || "Failed to save configuration.");
  };

  return (
    <div className="w-full">
      <AdminHeaderContainer>
        <AdminPageTitle title="Email Configuration" icon={Mail} />
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={handleTestConfiguration} disabled={store.isTesting}>
            {store.isTesting ? "Testing..." : "Test Configuration"}
          </Button>
          <Button
            onClick={handleSaveSettings}
            disabled={!store.isTested || store.isSaving}
            title={!store.isTested ? "Test configuration before saving" : ""}
          >
            {store.isSaving ? "Saving..." : "Save Configuration"}
          </Button>
        </div>
      </AdminHeaderContainer>

      <AdminScrollableContainer className="p-6">
        <Card className="shadow-sm border border-gray-200 rounded-xl w-full max-w-4xl mx-auto">
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(
                [
                  { label: "SMTP Host", id: "host" as const, placeholder: "Enter your SMTP host" },
                  { label: "Port", id: "port" as const, placeholder: "587", type: "number" },
                  { label: "Email Address", id: "email" as const, placeholder: "Enter your email address" },
                  { label: "Username", id: "username" as const, placeholder: "Enter your SMTP username" },
                  { label: "Password", id: "password" as const, placeholder: "Enter your SMTP password", type: "password" },
                ] as Array<{
                  label: string;
                  id: keyof EmailConfig;
                  placeholder: string;
                  type?: string;
                }>
              ).map(({ label, id, placeholder, type = "text" }) => (
                <div key={String(id)}>
                  <Label htmlFor={String(id)}>{label}</Label>
                  <Input
                    id={String(id)}
                    type={type}
                    value={store.config[id] as any}
                    onChange={(e) => store.setField(id, e.target.value)}
                    placeholder={placeholder}
                    className="mt-1"
                  />
                  {store.errors[id] && (
                    <p className="text-destructive text-sm mt-1">{store.errors[id]}</p>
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
                  value={store.config.encryption}
                  onChange={(e) => store.setField("encryption", e.target.value as EmailConfig["encryption"])}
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
});

const Wrapped: React.FC = () => (
  <EmailConfigProvider>
    <EmailConfigurationForm />
  </EmailConfigProvider>
);

export default Wrapped;
