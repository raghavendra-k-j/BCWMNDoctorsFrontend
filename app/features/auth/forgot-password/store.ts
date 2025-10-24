import { useState } from "react";

export interface ForgotPasswordStore {
  email: string;
  setEmail: (email: string) => void;
  error: string;
  setError: (error: string) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
}

export const useForgotPasswordStore = (): ForgotPasswordStore => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  return {
    email,
    setEmail,
    error,
    setError,
    loading,
    setLoading
  };
};
