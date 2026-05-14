import { Center, Spinner, Text, VStack } from "@chakra-ui/react";
import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toaster } from "../../components/common/toaster";
import { useAuthStore } from "../../store/auth.store";

export default function GoogleCallbackPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const setTokenAndLoadUser = useAuthStore((state) => state.setTokenAndLoadUser);
  const getDashboardPath = useAuthStore((state) => state.getDashboardPath);

  useEffect(() => {
    const token = params.get("token");
    if (!token) {
      toaster.create({ title: "Google sign-in failed", type: "error" });
      navigate("/login", { replace: true });
      return;
    }

    setTokenAndLoadUser(token)
      .then((user) => {
        toaster.create({ title: "Logged in successfully", type: "success" });
        navigate(params.get("redirect") || getDashboardPath(user?.role), { replace: true });
      })
      .catch(() => {
        toaster.create({ title: "Google sign-in failed", type: "error" });
        navigate("/login", { replace: true });
      });
  }, [getDashboardPath, navigate, params, setTokenAndLoadUser]);

  return (
    <Center minH="60vh">
      <VStack>
        <Spinner />
        <Text color="app.muted">Completing Google sign-in...</Text>
      </VStack>
    </Center>
  );
}
