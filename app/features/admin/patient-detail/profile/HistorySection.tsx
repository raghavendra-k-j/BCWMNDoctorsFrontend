import React from 'react';

interface HistorySectionProps {
  title: string;
  placeholder: string;
  value: string;
  onChange: (val: string) => void;
  isRisk: boolean;
  onRiskToggle: () => void;
}

const HistorySection: React.FC<HistorySectionProps> = ({
  title,
  placeholder,
  value,
  onChange,
  isRisk,
  onRiskToggle,
}) => {
  return (
    <div className="mb-6 border p-4 rounded-lg shadow-sm bg-white">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-lg font-semibold">{title}</h3>
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={isRisk}
            onChange={onRiskToggle}
            className="form-checkbox text-red-600"
          />
          <span className="text-sm text-gray-700">Mark as Risk</span>
        </label>
      </div>
      <textarea
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border rounded-md p-2 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
        rows={3}
      />
    </div>
  );
};

export default HistorySection;