import { Button, Center, Heading, Stack, Text } from "@chakra-ui/react";
import { Link, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { authService } from "../../services/auth.service";
import { toaster } from "../../components/common/toaster";

export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const [status, setStatus] = useState("Verifying your email...");

  useEffect(() => {
    const token = params.get("token");
    if (!token) {
      setStatus("Verification link is missing.");
      return;
    }
    authService.verifyEmail(token)
      .then(() => {
        setStatus("Your email has been verified.");
        toaster.create({ title: "Email verified successfully", type: "success" });
      })
      .catch((error) => {
        setStatus(error.response?.data?.message || "Unable to verify email.");
        toaster.create({ title: "Email verification failed", type: "error" });
      });
  }, [params]);

  return (
    <Center minH="60vh" px="4">
      <Stack gap="4" textAlign="center" maxW="520px">
        <Heading>Email verification</Heading>
        <Text color="app.muted">{status}</Text>
        <Button as={Link} to="/login">Go to login</Button>
      </Stack>
    </Center>
  );
}
