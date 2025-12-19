import { makeObservable, observable, action, runInAction, computed } from "mobx";
import type { ConfigSection, SaveConfigPayload } from "@/domain/applicationconfigration/models/applicationconfigmodel";
import { loadAppConfig, saveAppConfig } from "@/domain/applicationconfigration/services/applicationconfigservice";
import { ResEither } from "@/core/utils/res-either";
import { AppError } from "@/core/error/app-error";
import { toast } from "sonner";

export class AppConfigStore {
  schema: ConfigSection[] = [];
  formValues: Record<string, any> = {};
  errors: Record<string, string> = {};
  touched: Record<string, boolean> = {};
  loading: boolean = true;

  constructor() {
    makeObservable(this, {
      schema: observable,
      formValues: observable,
      errors: observable,
      touched: observable,
      loading: observable,
      loadConfig: action,
      handleChange: action,
      handleBlur: action,
      shouldShowError: action,
      saveConfig: action,
      hasErrors: computed,
    });
  }

  get hasErrors() {
    return Object.keys(this.errors).length > 0;
  }

  async loadConfig() {
    this.loading = true;
    const res = await loadAppConfig();

    if (res.isError()) {
      toast.error(`Error loading configuration: ${res.error.message}`);
      runInAction(() => {
        this.loading = false;
      });
      return;
    }

    const loadedSchema: ConfigSection[] = res.getOrThrow();

    runInAction(() => {
      this.schema = [...loadedSchema];

      const initialValues: Record<string, any> = {};
      loadedSchema.forEach((section: ConfigSection) => {
        section.fields.forEach((f) => {
          initialValues[f.name] =
            f.selectedValue ?? f.defaultValue ?? (f.type === "number" ? 0 : "");
        });
      });

      this.formValues = initialValues;
      this.loading = false;
    });
  }

  handleChange(name: string, value: any) {
    this.formValues[name] = value;
  }

  handleBlur(name: string) {
    this.touched[name] = true;
  }

  shouldShowError(name: string) {
    return this.touched[name] && this.errors[name];
  }

  async saveConfig() {
    const payload: SaveConfigPayload = this.schema.map((section) => ({
      section: section.section,
      fields: section.fields.map((f) => ({
        name: f.name,
        selectedValue: this.formValues[f.name],
      })),
    }));

    const res = await saveAppConfig(payload);
    if (res.isError()) {
      toast.error(`Failed to save configuration: ${res.error.message}`);
      return;
    }

    toast.success(res.data); // Success toast instead of alert
    this.loadConfig(); // reload config after save
  }
}
