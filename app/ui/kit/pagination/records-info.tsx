import React from "react";

interface RecordsInfoProps {
  currentPage: number;
  pageSize: number;
  totalRecords: number;
}

const RecordsInfo: React.FC<RecordsInfoProps> = ({ currentPage, pageSize, totalRecords }) => {
  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalRecords);

  return (
    <div className="text-sm text-secondary">
      Showing {start} to {end} of {totalRecords} records
    </div>
  );
};

export default RecordsInfo;