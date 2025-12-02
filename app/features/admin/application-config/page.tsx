import React, { useState, useEffect } from "react";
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

//import api from "@/lib/api-client"; // 👈 Your axios wrapper
import { api } from "@/infra/api/api";
//import { parseApiError } from "@/utils/error-utils";

const ExcelConfigForm: React.FC = () => {
  const [schema, setSchema] = useState<any[]>([]);
  const [formValues, setFormValues] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  // --------------------------------------------------
  // LOAD CONFIG FROM BACKEND
  // --------------------------------------------------
  const loadConfig = async () => {
    try {
      const res = await api.client.get(`/dev/api/api/config/load`);
      const loadedSchema = res.data;

      setSchema(loadedSchema);

      // prepare form values
      const initialValues: Record<string, any> = {};

      loadedSchema.forEach((section: any) => {
        section.fields.forEach((f: any) => {
          initialValues[f.name] =
            f.selectedValue ??
            f.defaultValue ??
            (f.type === "number" ? 0 : "");
        });
      });

      setFormValues(initialValues);
    } catch (err) {
      console.error("Error loading config:", err);
      alert("Error loading configuration");
    } finally {
      setLoading(false);
    }
  };

  // INITIAL LOAD
  useEffect(() => {
    loadConfig();
  }, []);

  // --------------------------------------------------
  // HANDLE VALUE CHANGE + VALIDATION
  // --------------------------------------------------
  const handleChange = (name: string, value: any) => {
    setFormValues((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleBlur = (name: string) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const shouldShowError = (name: string) => touched[name] && errors[name];

  // --------------------------------------------------
  // SAVE CONFIG → BACKEND
  // --------------------------------------------------
  const handleSave = async () => {
    // Build payload in THIS EXACT FORMAT:
    // [
    //   { section: "...", fields: [{ name, selectedValue }] }
    // ]
    const payload = schema.map((section: any) => ({
      section: section.section,
      fields: section.fields.map((f: any) => ({
        name: f.name,
        selectedValue: formValues[f.name],
      })),
    }));

    try {
      const res = await api.client.post(`/dev/api/api/config/save`, payload);

      alert(res.data || "Configuration saved!");

      // Reload so updated values refresh properly
      loadConfig();
    } catch (err) {
      console.error("Error saving config:", err);
      alert("Failed to save configuration");
    }
  };

  if (loading) return <div className="p-6">Loading configuration...</div>;

  return (
    <AdminFixedMain>
      <AdminHeaderContainer>
        <AdminPageTitle title="Application Configuration" />
        <Button onClick={handleSave}>Save Configuration</Button>
      </AdminHeaderContainer>

      <div className="p-6 space-y-6 overflow-auto h-[calc(100vh-4rem)]">
        {schema.map((section: any, si: number) => (
          <Card key={si}>
            <CardContent>
              <h3 className="font-semibold text-lg pb-2">{section.section}</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {section.fields.map((field: any, fi: number) => (
                  <div key={fi} className="space-y-1">
                    <Label>{field.label}</Label>

                    {/* TEXT FIELD */}
                    {field.type === "text" && (
                      <Input
                        value={formValues[field.name] || ""}
                        onChange={(e) =>
                          handleChange(field.name, e.target.value)
                        }
                        onBlur={() => handleBlur(field.name)}
                      />
                    )}

                    {/* TEXTAREA */}
                    {field.type === "textarea" && (
                      <Textarea
                        rows={3}
                        value={formValues[field.name] || ""}
                        onChange={(e) =>
                          handleChange(field.name, e.target.value)
                        }
                        onBlur={() => handleBlur(field.name)}
                      />
                    )}

                    {/* NUMBER */}
                    {field.type === "number" && (
                      <Input
                        type="number"
                        value={formValues[field.name]}
                        onChange={(e) =>
                          handleChange(field.name, Number(e.target.value))
                        }
                        onBlur={() => handleBlur(field.name)}
                      />
                    )}

                    {/* SELECT */}
                    {field.type === "select" && (
                      <Select
                        value={String(formValues[field.name])}
                        onValueChange={(value) => {
                          const v =
                            typeof field.defaultValue === "number"
                              ? Number(value)
                              : value;

                          handleChange(field.name, v);
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={`Select ${field.label}`} />
                        </SelectTrigger>
                        <SelectContent>
                          {field.options?.map((opt: any) => (
                            <SelectItem key={String(opt)} value={String(opt)}>
                              {opt}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}

                    {/* ERROR MESSAGE */}
                    {shouldShowError(field.name) && (
                      <p className="text-xs text-red-500">
                        {errors[field.name]}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </AdminFixedMain>
  );
};

export default ExcelConfigForm;
