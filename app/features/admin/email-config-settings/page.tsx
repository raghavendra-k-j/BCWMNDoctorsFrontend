import React from "react";
import { observer } from "mobx-react-lite";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Label } from "@/ui/components/label";
import { Card, CardContent } from "@/ui/components/card";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { Mail } from "lucide-react";
import { EmailConfigurationContext, useEmailConfigurationStore } from "./context";
import { EmailConfigurationStore } from "./store";

const EmailConfigurationForm: React.FC = observer(() => {
  const store = useEmailConfigurationStore();

  const handleChange = (field: keyof typeof store.config, value: string) => {
    store.setConfig(field, value);
  };

  const formFields = [
    { id: "host" as const, label: "SMTP Host", placeholder: "Enter your SMTP host" },
    { id: "port" as const, label: "Port", placeholder: "587" },
    { id: "email" as const, label: "Email Address", placeholder: "Enter your email address" },
    { id: "username" as const, label: "Username", placeholder: "Enter your SMTP username" },
    { id: "password" as const, label: "Password", placeholder: "Enter your SMTP password", type: "password" },
  ];

  return (
    <div className="w-full">
      <AdminHeaderContainer>
        <AdminPageTitle title="Email Configuration" icon={Mail} />
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={store.testConfiguration}
            disabled={store.isTesting}
          >
            {store.isTesting ? "Testing..." : "Test Configuration"}
          </Button>
          <Button
            onClick={store.saveSettings}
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
              {formFields.map(({ id, label, placeholder, type = "text" }) => (
                <div key={id}>
                  <Label htmlFor={id}>{label}</Label>
                  <Input
                    id={id}
                    type={type}
                    value={store.config[id]}
                    onChange={(e) => handleChange(id, e.target.value)}
                    placeholder={placeholder}
                    className="mt-1"
                  />
                  {store.errors[id] && (
                    <p className="text-destructive text-sm mt-1">{store.errors[id]}</p>
                  )}
                </div>
              ))}

              {/* Encryption Dropdown */}
              <div>
                <Label htmlFor="encryption">Encryption</Label>
                <select
                  id="encryption"
                  className="w-full mt-1 px-3 py-2 border rounded-md border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  value={store.config.encryption}
                  onChange={(e) =>
                    handleChange("encryption", e.target.value)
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
});

const EmailConfigurationPage: React.FC = () => {
  const store = React.useMemo(() => new EmailConfigurationStore(), []);
  return (
    <EmailConfigurationContext.Provider value={store}>
      <EmailConfigurationForm />
    </EmailConfigurationContext.Provider>
  );
};

export default EmailConfigurationPage;
