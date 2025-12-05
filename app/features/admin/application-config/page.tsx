import React, { useEffect, useRef } from "react";
import { Observer } from "mobx-react-lite";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Label } from "@/ui/components/label";
import { Textarea } from "@/ui/components/textarea";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/ui/components/select";
import { Card, CardContent } from "@/ui/components/card";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AppConfigStore } from "./store";
import { AppConfigContext } from "./context";

const ExcelConfigFormPage: React.FC = () => {
  const storeRef = useRef<AppConfigStore | null>(null);
  if (!storeRef.current) storeRef.current = new AppConfigStore();
  const store = storeRef.current;

  useEffect(() => {
    store.loadConfig();
  }, [store]);

  return (
    <AppConfigContext.Provider value={store}>
      <Observer>
        {() => (
          <AdminFixedMain>
            <AdminHeaderContainer>
              <AdminPageTitle title="Application Configuration" />
              <Button onClick={() => store.saveConfig()}>Save Configuration</Button>
            </AdminHeaderContainer>

            {store.loading ? (
              <div className="p-6">Loading configuration...</div>
            ) : (
              <div className="p-6 space-y-6 overflow-auto h-[calc(100vh-4rem)]">
                {store.schema.map((section, si) => (
                  <Card key={si}>
                    <CardContent>
                      <h3 className="font-semibold text-lg pb-2">{section.section}</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {section.fields.map((field, fi) => (
                          <div key={fi} className="space-y-1">
                            <Label>{field.label}</Label>

                            {field.type === "text" && (
                              <Input
                                value={store.formValues[field.name] || ""}
                                onChange={(e) =>
                                  store.handleChange(field.name, e.target.value)
                                }
                                onBlur={() => store.handleBlur(field.name)}
                              />
                            )}

                            {field.type === "textarea" && (
                              <Textarea
                                rows={3}
                                value={store.formValues[field.name] || ""}
                                onChange={(e) =>
                                  store.handleChange(field.name, e.target.value)
                                }
                                onBlur={() => store.handleBlur(field.name)}
                              />
                            )}

                            {field.type === "number" && (
                              <Input
                                type="number"
                                value={store.formValues[field.name]}
                                onChange={(e) =>
                                  store.handleChange(field.name, Number(e.target.value))
                                }
                                onBlur={() => store.handleBlur(field.name)}
                              />
                            )}

                            {field.type === "select" && (
                              <Select
                                value={String(store.formValues[field.name])}
                                onValueChange={(value) =>
                                  store.handleChange(
                                    field.name,
                                    typeof field.defaultValue === "number" ? Number(value) : value
                                  )
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder={`Select ${field.label}`} />
                                </SelectTrigger>
                                <SelectContent>
                                  {field.options?.map((opt) => (
                                    <SelectItem key={String(opt)} value={String(opt)}>
                                      {opt}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}

                            {store.shouldShowError(field.name) && (
                              <p className="text-xs text-red-500">{store.errors[field.name]}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </AdminFixedMain>
        )}
      </Observer>
    </AppConfigContext.Provider>
  );
};

export default ExcelConfigFormPage;
