import React from "react";
import { observer, Observer } from "mobx-react-lite";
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
import { useTranslation } from "react-i18next";
import { notificationsNamespace } from "@/i18n/namespaces";

const EmailConfigurationForm: React.FC = observer(() => {
  const store = useEmailConfigurationStore();
  const { t } = useTranslation(notificationsNamespace);

  const handleChange = (field: keyof typeof store.config, value: string) => {
    store.setConfig(field, value);
  };

  const formFields = [
    { id: "host" as const, label: t("field_smtp_host_label"), placeholder: t("field_smtp_host_placeholder") },
    { id: "port" as const, label: t("field_port_label"), placeholder: t("field_port_placeholder") },
    { id: "email" as const, label: t("field_email_label"), placeholder: t("field_email_placeholder") },
    { id: "username" as const, label: t("field_username_label"), placeholder: t("field_username_placeholder") },
    { id: "password" as const, label: t("field_password_label"), placeholder: t("field_password_placeholder"), type: "password" },
  ];

  return (
    <div className="w-full">
      <AdminHeaderContainer>
        <AdminPageTitle title={t("page_title")} icon={Mail} />
        <div className="flex items-center gap-3">
          <Observer>
            {() => (
              <Button
                type="button"
                loading={store.isTesting}
                onClick={store.testConfiguration}
                disabled={store.isTesting}
                variant="outline"
              >
                {store.isTesting ? t("action_testing") : t("action_test_configuration")}
              </Button>
            )}
          </Observer>

          <Observer>
            {() => (
              <Button
                type="button"
                loading={store.isSaving}
                onClick={store.saveSettings}
                disabled={store.isSaving}
              >
                {store.isSaving ? t("action_saving") : t("action_save_configuration")}
              </Button>
            )}
          </Observer>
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
                <Label htmlFor="encryption">{t("field_encryption_label")}</Label>
                <select
                  id="encryption"
                  className="w-full mt-1 px-3 py-2 border rounded-md border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  value={store.config.encryption}
                  onChange={(e) => handleChange("encryption", e.target.value)}
                >
                  <option value="SSL">{t("encryption_ssl")}</option>
                  <option value="TLS">{t("encryption_tls")}</option>
                  <option value="None">{t("encryption_none")}</option>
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
