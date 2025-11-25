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