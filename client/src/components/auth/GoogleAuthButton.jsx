import { Button } from "@chakra-ui/react";
import { FcGoogle } from "react-icons/fc";

const apiOrigin = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/api\/?$/, "");

export default function GoogleAuthButton({ label = "Continue with Google" }) {
  return (
    <Button variant="outline" onClick={() => { window.location.href = `${apiOrigin}/api/auth/google`; }}>
      <FcGoogle />
      {label}
    </Button>
  );
}
