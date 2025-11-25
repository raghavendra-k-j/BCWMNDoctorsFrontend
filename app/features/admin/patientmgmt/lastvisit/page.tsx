import { useParams } from "react-router-dom";

export default function LastVisitPage() {
  const { patientId } = useParams();

  return (
    <div className="p-6">
      <h2 className="text-2xl font-semibold mb-4">Last Visit</h2>
      {/* Add your last visit details content here */}
      <p>Patient ID: {patientId}</p>
    </div>
  );
}