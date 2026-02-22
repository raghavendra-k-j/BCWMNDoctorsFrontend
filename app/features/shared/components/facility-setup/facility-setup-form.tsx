/**
 * Simple Facility Setup Form
 * Only collects admin credentials - all other data uses dummy values
 */

import { useState } from "react";
import { toast } from "sonner";

export function FacilitySetupForm() {
    const [apiUrl, setApiUrl] = useState("");
    const [adminEmail, setAdminEmail] = useState("");
    const [adminPassword, setAdminPassword] = useState("");
    const [superAdminPassword, setSuperAdminPassword] = useState("");
    const [adminPhone, setAdminPhone] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        console.log("[FacilitySetup] Starting facility creation...");
        console.log("[FacilitySetup] apiUrl:", apiUrl);
        console.log("[FacilitySetup] adminEmail:", adminEmail);
        console.log("[FacilitySetup] adminPhone:", adminPhone);

        const fullUrl = `${apiUrl}/dev/api/facilities/create`;
        console.log("[FacilitySetup] Full URL:", fullUrl);

        const requestData = {
            name: "Demo Medical Center",
            brandName: "Demo Medical Center",
            type: "CLINIC",
            abbrevation: "DMC",
            printableName: "Demo Medical Center",
            contactNumber: "9876543210",
            email: "contact@demomedical.com",
            website: "https://demomedical.com",
            teleconsultationPhone: "8069207100",
            addressLine1: "123 Medical Plaza",
            addressLandmark: "Near City Hospital",
            city: "Bangalore",
            state: "Karnataka",
            pincode: "560001",
            country: "India",
            adminEmail,
            adminPhone,
            adminPassword,
            superAdminPassword
        };

        console.log("[FacilitySetup] Request data:", JSON.stringify(requestData, null, 2));

        try {
            console.log("[FacilitySetup] Sending POST request...");
            const response = await fetch(fullUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(requestData),
            });

            console.log("[FacilitySetup] Response status:", response.status);
            console.log("[FacilitySetup] Response ok:", response.ok);

            const data = await response.json();
            console.log("[FacilitySetup] Response data:", data);

            if (!response.ok) {
                console.error("[FacilitySetup] Error response:", data);
                toast.error(data.message || "Failed to create facility");
                return;
            }

            console.log("[FacilitySetup] Facility created successfully!");
            toast.success("Facility created successfully!");

            setTimeout(() => {
                console.log("[FacilitySetup] Reloading page...");
                window.location.reload();
            }, 1000);
        } catch (error: any) {
            console.error("[FacilitySetup] Exception caught:", error);
            toast.error(error.message || "Failed to create facility");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} style={{ maxWidth: "600px", display: "flex", flexDirection: "column", gap: "16px" }}>
            <input
                type="url"
                placeholder="API URL (e.g., https://dev.aryamba.com)"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                required
                disabled={isSubmitting}
                style={{ padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
            />
            <input
                type="email"
                placeholder="Admin Email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                required
                disabled={isSubmitting}
                style={{ padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
            />
            <input
                type="password"
                placeholder="Admin Password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                required
                disabled={isSubmitting}
                style={{ padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
            />
            <input
                type="password"
                placeholder="Super Admin Password"
                value={superAdminPassword}
                onChange={(e) => setSuperAdminPassword(e.target.value)}
                required
                disabled={isSubmitting}
                style={{ padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
            />
            <input
                type="tel"
                placeholder="Admin Phone"
                value={adminPhone}
                onChange={(e) => setAdminPhone(e.target.value)}
                required
                disabled={isSubmitting}
                style={{ padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
            />
            <button
                type="submit"
                disabled={isSubmitting}
                style={{ padding: "10px", borderRadius: "4px", border: "none", background: "#3b82f6", color: "white", cursor: isSubmitting ? "not-allowed" : "pointer" }}
            >
                {isSubmitting ? "Creating..." : "Create Facility"}
            </button>
        </form>
    );
}
