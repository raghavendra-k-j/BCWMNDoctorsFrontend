import React, { useState } from "react";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Label } from "@/ui/components/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/components/card";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { toast } from "sonner";
import { Mail } from "lucide-react";

interface EmailConfig {
  host: string;
  port: string;
  email: string;
  username: string;
  password: string;
  encryption: "SSL" | "TLS" | "None";
}

const EmailConfigurationForm: React.FC = () => {
  const [config, setConfig] = useState<EmailConfig>({
    host: "",
    port: "587",
    email: "",
    username: "",
    password: "",
    encryption: "TLS",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof EmailConfig, string>>>({});
  const [isTestSuccessful, setIsTestSuccessful] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  const handleChange = (field: keyof EmailConfig, value: string) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      const newErrors = { ...errors };
      delete newErrors[field];
      setErrors(newErrors);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof EmailConfig, string>> = {};
    if (!config.host.trim()) newErrors.host = "SMTP Host is required";
    if (!config.port || !/^\d+$/.test(config.port)) newErrors.port = "Enter a valid port number";
    if (!config.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.email)) newErrors.email = "Enter a valid email";
    if (!config.username.trim()) newErrors.username = "Username is required";
    if (!config.password) newErrors.password = "Password is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleTestConfiguration = async () => {
    if (!validateForm()) return;

    setIsTesting(true);
    try {
      // TODO: Replace with actual backend API call
      toast.success("Test email sent successfully!");
      setIsTestSuccessful(true);
    } catch (err: any) {
      toast.error(err.message || "Failed to test configuration");
      setIsTestSuccessful(false);
    } finally {
      setIsTesting(false);
    }
  };

  const handleSaveSettings = async () => {
    if (!isTestSuccessful) {
      toast.error("Please test your configuration before saving.");
      return;
    }
    try {
      // TODO: Replace with actual save API call
      toast.success("Configuration saved successfully!");
    } catch (err: any) {
      toast.error(err.message || "Failed to save configuration");
    }
  };

  return (
    <div className="w-full">
      {/* Admin Header */}
      <AdminHeaderContainer>
        <AdminPageTitle title="Email Configuration" icon={Mail} />
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={handleTestConfiguration}
            disabled={isTesting}
          >
            {isTesting ? "Testing..." : "Test Configuration"}
          </Button>
          <Button onClick={handleSaveSettings}>
            Save Configuration
          </Button>
        </div>
      </AdminHeaderContainer>

      <AdminScrollableContainer className="p-6">
        <Card className="shadow-sm border border-gray-200 rounded-xl w-full max-w-4xl mx-auto">
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* SMTP Host */}
              <div>
                <Label htmlFor="host">SMTP Host</Label>
                <Input
                  id="host"
                  value={config.host}
                  onChange={(e) => handleChange("host", e.target.value)}
                  placeholder="smtp.example.com"
                  className="mt-1"
                />
                {errors.host && <p className="text-destructive text-sm mt-1">{errors.host}</p>}
              </div>

              {/* Port */}
              <div>
                <Label htmlFor="port">Port</Label>
                <Input
                  id="port"
                  type="number"
                  value={config.port}
                  onChange={(e) => handleChange("port", e.target.value)}
                  placeholder="587"
                  className="mt-1"
                />
                {errors.port && <p className="text-destructive text-sm mt-1">{errors.port}</p>}
              </div>

              {/* Email */}
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  value={config.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  placeholder="noreply@example.com"
                  className="mt-1"
                />
                {errors.email && <p className="text-destructive text-sm mt-1">{errors.email}</p>}
              </div>

              {/* Username */}
              <div>
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  value={config.username}
                  onChange={(e) => handleChange("username", e.target.value)}
                  placeholder="SMTP username"
                  className="mt-1"
                />
                {errors.username && <p className="text-destructive text-sm mt-1">{errors.username}</p>}
              </div>

              {/* Password */}
              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={config.password}
                  onChange={(e) => handleChange("password", e.target.value)}
                  placeholder="SMTP password"
                  className="mt-1"
                />
                {errors.password && <p className="text-destructive text-sm mt-1">{errors.password}</p>}
              </div>

              {/* Encryption */}
              <div>
                <Label htmlFor="encryption">Encryption</Label>
                <select
                  id="encryption"
                  className="w-full mt-1 px-3 py-2 border rounded-md border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400"
                  value={config.encryption}
                  onChange={(e) => handleChange("encryption", e.target.value as any)}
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
};

export default EmailConfigurationForm;
