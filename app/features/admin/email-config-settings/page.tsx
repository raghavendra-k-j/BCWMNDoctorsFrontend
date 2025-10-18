import React, { useRef } from "react";
import { Observer } from "mobx-react-lite";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Label } from "@/ui/components/label";
import { Card, CardContent } from "@/ui/components/card";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { Mail } from "lucide-react";
import { EmailConfigContext } from "./context";
import { EmailConfigStore } from "./store";
import type { EncryptionType } from "@/domain/email-config-setting/models/email-config-model";

type Props = {
  store: EmailConfigStore;
};

const EmailConfigurationForm: React.FC<Props> = ({ store }) => {

  return (
    <Observer>
      {() => (
        <div className="w-full">
          <AdminHeaderContainer>
            <AdminPageTitle title="Email Configuration" icon={Mail} />
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => store.testConfiguration()}
                disabled={store.isTesting}
              >
                {store.isTesting ? "Testing..." : "Test Configuration"}
              </Button>
              <Button
                onClick={() => store.saveConfiguration()}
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
                        value={(store.config as any)[id]}
                        onChange={(e) =>
                          store.handleChange(id as keyof typeof store.config, e.target.value)
                        }
                        placeholder={placeholder}
                        className="mt-1"
                      />
                      {store.errors[id as keyof typeof store.errors] && (
                        <p className="text-destructive text-sm mt-1">
                          {store.errors[id as keyof typeof store.errors]}
                        </p>
                      )}
                      {id === "port" && store.portWarning && (
                        <p className="text-sm text-yellow-600 mt-1">{store.portWarning}</p>
                      )}
                    </div>
                  ))}

                  <div>
                    <Label htmlFor="encryption">Encryption</Label>
                    <select
                      id="encryption"
                      className="w-full mt-1 px-3 py-2 border rounded-md border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
                      value={store.config.encryption}
                      onChange={(e) =>
                        store.handleChange("encryption", e.target.value as EncryptionType)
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
      )}
    </Observer>
  );
};

export default EmailConfigurationPageWrapper;

export function EmailConfigurationPageWrapper() {
  const storeRef = useRef<EmailConfigStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = new EmailConfigStore();
  }

  return (
    <EmailConfigContext.Provider value={storeRef.current}>
      <EmailConfigurationForm store={storeRef.current} />
    </EmailConfigContext.Provider>
  );
}