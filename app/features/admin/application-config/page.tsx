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

import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { Card, CardContent } from "@/ui/components/card";

import CONFIG_SCHEMA from "./config.json";  // <-- NEW IMPORT

import { validateField, validateAllFields } from "@/domain/validation/config-validations";

const ExcelConfigForm: React.FC = () => {
  const [formValues, setFormValues] = useState<any>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Load default values from JSON file
  useEffect(() => {
    const initialValues: any = {};

    CONFIG_SCHEMA.forEach((section) => {
      section.fields.forEach((field) => {
        initialValues[field.name] =
          field.defaultValue ?? (field.type === "boolean" ? false : "");
      });
    });

    setFormValues(initialValues);
  }, []);

  const handleChange = (name: string, value: any) => {
    setFormValues((prev: any) => {
      const newValues = { ...prev, [name]: value };

      const validationResult = validateField(name, value, newValues);
      setErrors((prevErrors) => {
        const newErrors = { ...prevErrors };
        if (!validationResult.isValid && validationResult.error) {
          newErrors[name] = validationResult.error;
        } else {
          delete newErrors[name];
        }
        return newErrors;
      });

      return newValues;
    });
  };

  const handleBlur = (name: string) => {
    setTouched((prev) => ({ ...prev, [name]: true }));

    const validationResult = validateField(name, formValues[name], formValues);

    setErrors((prev) => {
      const newErrors = { ...prev };
      if (!validationResult.isValid && validationResult.error) {
        newErrors[name] = validationResult.error!;
      } else {
        delete newErrors[name];
      }
      return newErrors;
    });
  };

  const handleSave = () => {
    const allErrors = validateAllFields(formValues);
    setErrors(allErrors);

    const allTouched: Record<string, boolean> = {};
    CONFIG_SCHEMA.forEach((section) => {
      section.fields.forEach((field) => (allTouched[field.name] = true));
    });
    setTouched(allTouched);

    if (Object.keys(allErrors).length === 0) {
      console.log("Saved config:", formValues);
      alert("Configuration saved successfully!");
    } else {
      alert("Fix validation errors before saving.");
    }
  };

  const shouldShowError = (fieldName: string) =>
    touched[fieldName] && errors[fieldName];

  return (
    <AdminFixedMain>
      <AdminHeaderContainer>
        <AdminPageTitle title="Application Configuration" />
        <div className="flex items-center gap-3">
          <Button onClick={handleSave}>Save Configuration</Button>
        </div>
      </AdminHeaderContainer>

      <div className="p-6 space-y-6 overflow-auto h-[calc(100vh-4rem)]">
        {CONFIG_SCHEMA.map((section, si) => (
          <Card key={si}>
            <CardContent>
              <h3 className="font-semibold text-lg pb-2">{section.section}</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {section.fields.map((field, fi) => (
                  <div key={fi} className="space-y-1">
                    <Label htmlFor={field.name}>{field.label}</Label>

                    {/* TEXT */}
                    {field.type === "text" && (
                      <Input
                        id={field.name}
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
                        id={field.name}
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
                        id={field.name}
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
                          const convertedValue =
                            typeof field.defaultValue === "number"
                              ? Number(value)
                              : value;

                          handleChange(field.name, convertedValue);
                          handleBlur(field.name);
                        }}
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
