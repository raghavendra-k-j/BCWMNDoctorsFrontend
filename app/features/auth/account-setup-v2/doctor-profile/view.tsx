import { Button } from "@/ui/components/button";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { ArrowRight, BriefcaseMedical, Upload, X } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { motion } from "motion/react";
import { useRef } from "react";
import { useAccountSetupV2Store } from "../context";
import {
    AuthCard,
    AuthFormHeader,
} from "../../components/auth-page-container";


//#region Doctor Profile Step View
export function DoctorProfileStepView() {
    const store = useAccountSetupV2Store();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await store.submitDoctorProfile();
    };

    return (
        <AuthCard>
            <AuthFormHeader
                icon={
                    <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    >
                        <BriefcaseMedical className="size-6 text-primary-600" />
                    </motion.div>
                }
                title="Doctor Profile Setup"
                description="Complete your professional profile to get started."
            />

            <form onSubmit={handleSubmit} className="space-y-6 mt-6">
                {/* Text Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <TextFormField
                        id="input-qualification-v2"
                        label="Qualification"
                        placeholder="e.g. MBBS, MD"
                        field={store.qualificationField}
                        required
                    />

                    <TextFormField
                        id="input-speciality-v2"
                        label="Speciality"
                        placeholder="e.g. Cardiology, Dermatology"
                        field={store.specialityField}
                        required
                    />

                    <TextFormField
                        id="input-registration-no-v2"
                        label="Registration Number"
                        placeholder="e.g. MCI-12345"
                        field={store.registrationNoField}
                        required
                    />

                    <div>
                        <label className="text-sm font-medium text-default mb-1.5 block">
                            Career Start Date <span className="text-destructive">*</span>
                        </label>
                        <Observer>
                            {() => (
                                <input
                                    id="input-career-start-date-v2"
                                    type="date"
                                    className="w-full h-10 px-3 border border-default rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                                    value={store.careerStartDateField.value
                                        ? store.careerStartDateField.value.toISOString().split("T")[0]
                                        : ""
                                    }
                                    max={new Date().toISOString().split("T")[0]}
                                    onChange={(e) => {
                                        const dateValue = e.target.value ? new Date(e.target.value) : null;
                                        store.careerStartDateField.set(dateValue);
                                    }}
                                    required
                                />
                            )}
                        </Observer>
                    </div>
                </div>

                {/* File Uploads */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Observer>
                        {() => (
                            <FileUploadField
                                id="upload-registration-certificate-v2"
                                label="Registration Certificate"
                                file={store.registrationCertificateFile}
                                onFileChange={(file) => store.setRegistrationCertificate(file)}
                                accept=".pdf,.jpg,.jpeg,.png"
                            />
                        )}
                    </Observer>

                    <Observer>
                        {() => (
                            <FileUploadField
                                id="upload-digital-signature-v2"
                                label="Digital Signature"
                                file={store.digitalSignatureFile}
                                onFileChange={(file) => store.setDigitalSignature(file)}
                                accept=".jpg,.jpeg,.png"
                            />
                        )}
                    </Observer>
                </div>

                <Observer>
                    {() => (
                        <Button
                            type="submit"
                            size="lg"
                            className="w-full"
                            loading={store.isSubmittingDoctorProfile}
                            disabled={store.isSubmittingDoctorProfile}
                        >
                            Save Profile
                            {!store.isSubmittingDoctorProfile && <ArrowRight className="size-4 ml-1" />}
                        </Button>
                    )}
                </Observer>
            </form>
        </AuthCard>
    );
}
//#endregion


//#region File Upload Field Component
interface FileUploadFieldProps {
    id: string;
    label: string;
    file: File | null;
    onFileChange: (file: File | null) => void;
    accept?: string;
}

function FileUploadField({ id, label, file, onFileChange, accept }: FileUploadFieldProps) {
    const inputRef = useRef<HTMLInputElement>(null);

    return (
        <div>
            <label className="text-sm font-medium text-default mb-1.5 block">
                {label} <span className="text-destructive">*</span>
            </label>
            <input
                ref={inputRef}
                id={id}
                type="file"
                className="hidden"
                accept={accept}
                onChange={(e) => {
                    const selectedFile = e.target.files?.[0] ?? null;
                    onFileChange(selectedFile);
                }}
            />

            {file ? (
                <div className="flex items-center gap-2 p-3 bg-primary-50 border border-primary-100 rounded-lg">
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-primary-700 truncate">{file.name}</p>
                        <p className="text-xs text-primary-500">
                            {(file.size / 1024).toFixed(1)} KB
                        </p>
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-auto p-1 text-primary-600 hover:text-destructive hover:bg-destructive/10 shrink-0"
                        onClick={() => {
                            onFileChange(null);
                            if (inputRef.current) inputRef.current.value = "";
                        }}
                    >
                        <X className="size-4" />
                    </Button>
                </div>
            ) : (
                <button
                    type="button"
                    className="w-full p-4 border-2 border-dashed border-neutral-300 rounded-lg text-center hover:border-primary-400 hover:bg-primary-50/50 transition-colors cursor-pointer"
                    onClick={() => inputRef.current?.click()}
                >
                    <Upload className="size-5 text-neutral-400 mx-auto mb-1" />
                    <p className="text-sm text-secondary">Click to upload</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                        {accept?.replace(/\./g, "").toUpperCase().split(",").join(", ")}
                    </p>
                </button>
            )}
        </div>
    );
}
//#endregion
