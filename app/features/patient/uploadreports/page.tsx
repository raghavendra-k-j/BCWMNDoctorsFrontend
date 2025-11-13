import React from "react";
import { Button } from "@/ui/components/button/button";
import { Card } from "@/ui/components/card";
import { Input } from "@/ui/components/input";
import { UploadCloud } from "lucide-react";

const UploadFilePage: React.FC = () => {
  const handleUploadClick = () => {
    alert("Upload File button clicked!");
    // Replace this later with actual file upload or dialog logic
  };

  return (
    <div className="flex flex-col w-full h-full bg-gray-50">
      {/* ✅ Top Bar */}
      <div className="flex items-center justify-between p-4  bg-white">
        <h1 className="text-xl font-semibold text-gray-800">Upload Report</h1>
        <Button onClick={handleUploadClick} variant="default" className="flex items-center gap-2">
          <UploadCloud className="h-4 w-4" />
          Upload File
        </Button>
      </div>

      {/* ✅ Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center p-6">
      </div>
    </div>
  );
};

export default UploadFilePage;
