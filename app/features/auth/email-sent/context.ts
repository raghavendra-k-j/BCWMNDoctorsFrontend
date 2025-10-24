// context.ts
import { useNavigate } from "react-router";

export const useEmailSentContext = () => {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate(-1); // go back
  };

  return { handleBack };
};
