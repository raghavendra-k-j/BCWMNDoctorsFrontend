// import { useParams } from "react-router-dom";

// export default function AppointmentDetailsPage() {
//   const { patientId } = useParams();

//   return (
//     <div className="p-6">
//       <h2 className="text-2xl font-semibold mb-4">Appointment Details</h2>
//       {/* Add your appointment details content here */}
//       <p>Patient ID: {patientId}</p>
//     </div>
//   );
// }
import React from "react";

const TestPage: React.FC = () => {
  return (
    <div style={{ padding: "40px", fontFamily: "Arial" }}>
      <h1>React + TypeScript Test Page</h1>
      <p>If you can see this message, React + TS is working correctly 🎉</p>

      <button
        onClick={() => alert("Button clicked!")}
        style={{
          marginTop: "20px",
          padding: "10px 20px",
          fontSize: "16px",
          cursor: "pointer",
        }}
      >
        Click Me
      </button>
    </div>
  );
};

export default TestPage;
