import ReactDOM from "react-dom";
import React, { useEffect, useState, useRef } from "react";
import { Lock, Unlock } from "lucide-react";
import { useNavigate } from "react-router";

function Page() {
  const [showOverlay, setShowOverlay] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const inactivityTimer = useRef<NodeJS.Timeout | null>(null);
  const navigate = useNavigate();

  const correctPin = "1234";
  const AUTO_LOCK_TIME = 60 * 60 * 1000; // ⏱️ 1 hour

  // Handle unlock manually
  const handleUnlock = () => {
    if (pin === correctPin) {
      setShowOverlay(false);
      setPin("");
      setError("");
      resetInactivityTimer(); // restart timer after unlock
      window.onpopstate = null; // restore normal navigation
    } else {
      setError("Incorrect PIN. Please try again.");
    }
  };

  // Reset inactivity timer on user activity
  const resetInactivityTimer = () => {
    if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    inactivityTimer.current = setTimeout(() => {
      setShowOverlay(true);
    }, AUTO_LOCK_TIME);
  };

  // Watch for user activity
  useEffect(() => {
    const events = ["mousemove", "keydown", "click", "scroll"];
    const handleActivity = () => resetInactivityTimer();

    events.forEach((event) => window.addEventListener(event, handleActivity));
    resetInactivityTimer();

    return () => {
      events.forEach((event) =>
        window.removeEventListener(event, handleActivity)
      );
      if (inactivityTimer.current) clearTimeout(inactivityTimer.current);
    };
  }, []);

  // Disable navigation when overlay is on
  useEffect(() => {
    if (showOverlay) {
      // Prevent browser back/forward
      const handlePopState = (event: PopStateEvent) => {
        event.preventDefault();
        window.history.pushState(null, "", window.location.href);
      };

      window.history.pushState(null, "", window.location.href);
      window.addEventListener("popstate", handlePopState);

      return () => {
        window.removeEventListener("popstate", handlePopState);
      };
    }
  }, [showOverlay]);

  // Disable scroll behind overlay
  useEffect(() => {
    document.body.style.overflow = showOverlay ? "hidden" : "auto";
  }, [showOverlay]);

  return (
    <div className="p-4">
      {/* Unlock icon (only visible when overlay is off) */}
      {!showOverlay && (
        <button
          onClick={() => setShowOverlay(true)}
          className="p-3 rounded-full text-white transition"
        >
          <Unlock size={20} />
        </button>
      )}

      {/* Overlay */}
      {showOverlay &&
        ReactDOM.createPortal(
          <div
            className="fixed top-0 left-0 w-screen h-screen z-[9999] flex flex-col items-center justify-center space-y-4 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('https://cdn.pixabay.com/photo/2017/08/04/05/49/newborn-2579144_1280.jpg')",
            }}
          >
            <div className="backdrop-blur-md bg-black/50 p-8 rounded-2xl flex flex-col items-center space-y-4 shadow-lg">
              <div className="w-[150px]">
                <img src="/branding/logo.png" alt="Logo" />
                <h1 className="text-white text-lg font-bold text-center">
                  Aryamba
                </h1>
              </div>

              <p className="text-white text-lg font-medium text-center">
                Your app is locked. Enter PIN to unlock.
              </p>

              <input
                type="password"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setError("");
                }}
                maxLength={4}
                className="w-40 text-center p-2 rounded bg-white outline-none border border-gray-300 focus:ring-2 focus:ring-blue-500"
                placeholder="Enter PIN"
              />

              {error && <p className="text-destructive text-sm">{error}</p>}

              <button
                type="button"
                onClick={handleUnlock}
                className="mt-2 px-4 py-2 text-white rounded transition"
              >
                Unlock App
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

export default Page;
