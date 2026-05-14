import { Box, Button, HStack, Text } from "@chakra-ui/react";
import { authService } from "../../services/auth.service";
import { useAuthStore } from "../../store/auth.store";
import { toaster } from "../common/toaster";

export default function EmailVerificationNotice() {
  const { user, isAuthenticated, loadCurrentUser } = useAuthStore();

  if (!isAuthenticated || !user || user.provider === "google" || user.isEmailVerified !== false) return null;

  const resend = async () => {
    try {
      await authService.resendVerification();
      await loadCurrentUser().catch(() => {});
      toaster.create({ title: "Verification email sent", type: "success" });
    } catch (error) {
      toaster.create({ title: error.response?.data?.message || "Unable to resend email", type: "error" });
    }
  };

  return (
    <Box bg="rgba(242,184,75,0.16)" borderBottomWidth="1px" borderColor="app.border" px="4" py="3">
      <HStack justify="center" gap="3" flexWrap="wrap">
        <Text fontSize="sm" fontWeight="700">Please verify your email to unlock ticket booking.</Text>
        <Button size="xs" variant="outline" onClick={resend}>Resend email</Button>
      </HStack>
    </Box>
  );
}
