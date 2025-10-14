import React, { useState, useEffect } from "react";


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
  const [testStatus, setTestStatus] = useState<{
    message: string;
    type: "success" | "error" | "info" | null;
  }>({ message: "", type: null });

  const [isTestSuccessful, setIsTestSuccessful] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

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
    if (!config.port || !/^\d+$/.test(config.port) || parseInt(config.port) < 1 || parseInt(config.port) > 65535)
      newErrors.port = "Port must be between 1 and 65535";
    if (!config.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.email))
      newErrors.email = "Please enter a valid email address";
    if (!config.username.trim()) newErrors.username = "Username is required";
    if (!config.password) newErrors.password = "Password is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  
  const handleTestConfiguration = async () => {
    if (!validateForm()) return;
    setIsLoading(true);
    setTestStatus({ message: "Testing connection to SMTP server...", type: "info" });

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      const success = Math.random() > 0.3; // Simulate 70% success rate for demo

      if (success) {
        setTestStatus({ 
          message: "✓ Connection successful! Test email sent successfully.", 
          type: "success" 
        });
        setIsTestSuccessful(true);
        setShowModal(true);
      } else {
        setTestStatus({ 
          message: "✗ Test failed. Please check your credentials and try again.", 
          type: "error" 
        });
        setIsTestSuccessful(false);
      }
    } catch {
      setTestStatus({ 
        message: "✗ Connection error. Please check your network and try again.", 
        type: "error" 
      });
      setIsTestSuccessful(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    if (!isTestSuccessful) {
      setTestStatus({ 
        message: "Please test your configuration before saving.", 
        type: "error" 
      });
      return;
    }

    setIsLoading(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setTestStatus({ 
        message: "✓ Configuration saved successfully!", 
        type: "success" 
      });
      setShowModal(false);
    } catch {
      setTestStatus({ 
        message: "✗ Failed to save configuration. Please try again.", 
        type: "error" 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = () => {
    switch (testStatus.type) {
      case "success": return "✓";
      case "error": return "✗";
      case "info": return "ⓘ";
      default: return "";
    }
  };

  return (
    <div className=" w-full bg-gradient-to-br from-slate-50 to-slate-100 overflow-auto">
      <div className="w-full min-h-screen  px-4 sm:px-6 lg:px-8">
        <div className="w-full mx-auto">
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden w-full">
            {/* Header */}
            <div className="bg-primary-600 px-3 py-4 w-full">
              <div className="flex items-center space-x-4">

                <div className="flex-1">
                  <h1 className="text-3xl font-bold text-white">Email Configuration</h1>
                </div>
              </div>
            </div>

            {/* Form Content */}
            <div className="sm:p-4 w-full">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
                {/* Left Column */}
                <div className="space-y-6">
                  <div className="w-full">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      SMTP Host
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      className={`w-full px-4 py-3 border rounded-xl transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-opacity-20 ${
                        errors.host 
                          ? "border-red-500 focus:ring-red-200" 
                          : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
                      }`}
                      placeholder="smtp.yourdomain.com"
                      value={config.host}
                      onChange={(e) => handleChange("host", e.target.value)}
                    />
                    {errors.host && (
                      <p className="text-red-600 text-sm font-medium mt-2 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        {errors.host}
                      </p>
                    )}
                  </div>

                  <div className="w-full">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Port
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      className={`w-full px-4 py-3 border rounded-xl transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-opacity-20 ${
                        errors.port 
                          ? "border-red-500 focus:ring-red-200" 
                          : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
                      }`}
                      placeholder="587"
                      value={config.port}
                      onChange={(e) => handleChange("port", e.target.value)}
                    />
                    {errors.port && (
                      <p className="text-red-600 text-sm font-medium mt-2 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        {errors.port}
                      </p>
                    )}
                  </div>

                  <div className="w-full">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email Address
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      className={`w-full px-4 py-3 border rounded-xl transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-opacity-20 ${
                        errors.email 
                          ? "border-red-500 focus:ring-red-200" 
                          : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
                      }`}
                      placeholder="your-email@domain.com"
                      value={config.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                    />
                    {errors.email && (
                      <p className="text-red-600 text-sm font-medium mt-2 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                  <div className="w-full">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Username
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      className={`w-full px-4 py-3 border rounded-xl transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-opacity-20 ${
                        errors.username 
                          ? "border-red-500 focus:ring-red-200" 
                          : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
                      }`}
                      placeholder="SMTP username"
                      value={config.username}
                      onChange={(e) => handleChange("username", e.target.value)}
                    />
                    {errors.username && (
                      <p className="text-red-600 text-sm font-medium mt-2 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        {errors.username}
                      </p>
                    )}
                  </div>

                  <div className="w-full">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Password
                      <span className="text-red-500 ml-1">*</span>
                    </label>
                    <input
                      type="password"
                      className={`w-full px-4 py-3 border rounded-xl transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-opacity-20 ${
                        errors.password 
                          ? "border-red-500 focus:ring-red-200" 
                          : "border-gray-300 focus:border-blue-500 focus:ring-blue-200"
                      }`}
                      placeholder="SMTP password"
                      value={config.password}
                      onChange={(e) => handleChange("password", e.target.value)}
                    />
                    {errors.password && (
                      <p className="text-red-600 text-sm font-medium mt-2 flex items-center">
                        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        {errors.password}
                      </p>
                    )}
                  </div>

                  <div className="w-full">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Encryption
                    </label>
                    <select
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-blue-200 focus:border-blue-500 appearance-none bg-white bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTQgNkw4IDEwTDEyIDZINloiIGZpbGw9IiM2QzcyODAiLz4KPC9zdmc+')] bg-no-repeat bg-right-4 bg-center-1/2"
                      value={config.encryption}
                      onChange={(e) => handleChange("encryption", e.target.value as any)}
                    >
                      <option value="SSL">SSL (Secure Sockets Layer)</option>
                      <option value="TLS">TLS (Transport Layer Security)</option>
                      <option value="None">No Encryption</option>
                    </select>
                    <p className="text-gray-500 text-sm mt-2">
                      {config.encryption === "SSL" && "Uses SSL encryption on port 465"}
                      {config.encryption === "TLS" && "Uses STARTTLS encryption on port 587"}
                      {config.encryption === "None" && "No encryption - not recommended"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Status Message */}
              {testStatus.message && (
                <div
                  className={`mt-6 p-4 rounded-xl border transition-all duration-300 ${
                    testStatus.type === "success"
                      ? "bg-green-50 border-green-200 text-green-800"
                      : testStatus.type === "error"
                      ? "bg-red-50 border-red-200 text-red-800"
                      : "bg-blue-50 border-blue-200 text-blue-800"
                  }`}
                >
                  <div className="flex items-center">
                    <span className="text-lg mr-3">{getStatusIcon()}</span>
                    <span className="font-medium">{testStatus.message}</span>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-8 flex flex-col sm:flex-row gap-4 w-full">
                <button
                  onClick={handleTestConfiguration}
                  disabled={isLoading}
                  className="flex-1 inline-flex items-center justify-center px-6 py-4 bg-primary-600 to-blue-700 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Testing Connection...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Test Configuration
                    </>
                  )}
                </button>

                <button
                  onClick={handleSaveSettings}
                  disabled={!isTestSuccessful || isLoading}
                  className="flex-1 inline-flex items-center justify-center px-6 py-4 bg-primary-600 to-green-700 text-white font-semibold rounded-xl hover:from-green-700 hover:to-green-800 transition-all duration-200 shadow-lg shadow-green-500/25 hover:shadow-xl hover:shadow-green-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Save Settings
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4 backdrop-blur-sm transition-all duration-300 overflow-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-auto my-8 transform transition-all duration-300 scale-100">
            <div className="p-6">
              <div className="flex items-center space-x-4 mb-4">
                <div className="bg-green-100 p-3 rounded-2xl">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Test Successful!</h3>
                  <p className="text-gray-600">Your email configuration is working correctly.</p>
                </div>
              </div>
              
              <p className="text-gray-700 mb-6">
                The test email was sent successfully. Do you want to save this configuration?
              </p>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveSettings}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-medium rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg shadow-blue-500/25"
                >
                  Save Configuration
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmailConfigurationForm;