// store.ts
import { useState, useEffect } from "react";
import { useLocation } from "react-router";

export const useEmailSentStore = () => {
  const location = useLocation();
  const [email, setEmail] = useState<string>("");

  useEffect(() => {
    const emailFromState = location.state?.email;
    const emailFromStorage = localStorage.getItem("tempLoginEmail");

    if (emailFromState) {
      setEmail(emailFromState);
      localStorage.setItem("tempLoginEmail", emailFromState);
    } else if (emailFromStorage) {
      setEmail(emailFromStorage);
    }
  }, [location]);

  return { email };
};
