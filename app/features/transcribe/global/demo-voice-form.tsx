/**
 * Demo Voice Form
 * 
 * A sample form demonstrating how to register with the global transcriber.
 * Place this component on any page to test the global record button functionality.
 * 
 * @example
 * ```tsx
 * import { DemoVoiceForm } from "@/features/transcribe/global/demo-voice-form";
 * 
 * function MyPage() {
 *     return <DemoVoiceForm />;
 * }
 * ```
 */

import { useEffect, useState } from "react";
import { useGlobalTranscriber } from "./context";
import type { JsonObject } from "@/core/types/json";

interface FormData {
    name: string;
    email: string;
    phone: string;
    message: string;
}

export function DemoVoiceForm() {
    const { registerForm } = useGlobalTranscriber();
    const [formData, setFormData] = useState<FormData>({
        name: "",
        email: "",
        phone: "",
        message: ""
    });
    const [lastTranscription, setLastTranscription] = useState<JsonObject | null>(null);

    // Register form with global transcriber
    useEffect(() => {
        const unregister = registerForm({
            id: "demo-contact-form",
            name: "Contact Form",
            getPrompt: () => `You are a form-filling assistant. The user will speak and you need to extract the following fields from their speech for a contact form:

- name: The person's full name
- email: Their email address
- phone: Their phone number (optional)
- message: Any message or content they want to include

Return ONLY a valid JSON object with these fields. Example:
{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "555-1234",
    "message": "I want to schedule an appointment"
}

If a field is not mentioned, use an empty string.`,
            handleData: (data: JsonObject) => {
                console.log("[DemoVoiceForm] Received transcription data:", data);
                setLastTranscription(data);
                setFormData({
                    name: String(data.name ?? ""),
                    email: String(data.email ?? ""),
                    phone: String(data.phone ?? ""),
                    message: String(data.message ?? "")
                });
            }
        });

        // Cleanup: unregister when component unmounts
        return unregister;
    }, [registerForm]);

    const handleInputChange = (field: keyof FormData) => (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        setFormData(prev => ({ ...prev, [field]: e.target.value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("[DemoVoiceForm] Form submitted:", formData);
        alert("Form submitted! Check console for data.");
    };

    const handleClear = () => {
        setFormData({ name: "", email: "", phone: "", message: "" });
        setLastTranscription(null);
    };

    return (
        <div className="p-6 max-w-lg mx-auto">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-bold mb-4 text-slate-900 dark:text-white">
                    Demo Contact Form
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                    This form is registered with the global transcriber. Click the mic button in the app bar to fill it with voice.
                </p>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                            Name
                        </label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={handleInputChange("name")}
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                            placeholder="Enter your name"
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                            Email
                        </label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={handleInputChange("email")}
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                            placeholder="Enter your email"
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                            Phone
                        </label>
                        <input
                            type="tel"
                            value={formData.phone}
                            onChange={handleInputChange("phone")}
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                            placeholder="Enter your phone (optional)"
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                            Message
                        </label>
                        <textarea
                            value={formData.message}
                            onChange={handleInputChange("message")}
                            rows={3}
                            className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                            placeholder="Enter your message"
                        />
                    </div>
                    
                    <div className="flex gap-2">
                        <button
                            type="submit"
                            className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium transition-colors"
                        >
                            Submit
                        </button>
                        <button
                            type="button"
                            onClick={handleClear}
                            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 rounded-md font-medium transition-colors"
                        >
                            Clear
                        </button>
                    </div>
                </form>
                
                {lastTranscription && (
                    <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-md">
                        <p className="text-sm font-medium text-green-800 dark:text-green-200 mb-1">
                            Last Transcription:
                        </p>
                        <pre className="text-xs text-green-700 dark:text-green-300 overflow-auto">
                            {JSON.stringify(lastTranscription, null, 2)}
                        </pre>
                    </div>
                )}
            </div>
        </div>
    );
}
