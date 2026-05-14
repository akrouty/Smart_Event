import { Box, Button, Center, Field, Heading, Input, Stack, Text } from "@chakra-ui/react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../../components/common/AuthCard";
import GoogleAuthButton from "../../components/auth/GoogleAuthButton";
import BrandLogo from "../../components/common/BrandLogo";
import { darkFieldProps } from "../../components/common/formStyles";
import PageTransition from "../../components/common/PageTransition";
import { toaster } from "../../components/common/toaster";
import { useAuthStore } from "../../store/auth.store";

const initialForm = {
  email: "",
  password: "",
};

export default function LoginPage() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const getDashboardPath = useAuthStore((state) => state.getDashboardPath);
  const isLoading = useAuthStore((state) => state.isLoading);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = "Enter a valid email address";
    if (!form.password) nextErrors.password = "Password is required";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    try {
      const user = await login(form);
      const rolePath = getDashboardPath(user.role);
      toaster.create({ title: "Logged in successfully", type: "success" });
      navigate(rolePath, { replace: true });
    } catch (error) {
      toaster.create({ title: error.response?.data?.message || "Login failed", type: "error" });
    }
  };

  return (
    <PageTransition>
      <Center minH="calc(100vh - 73px)" px="4" py="10">
        <AuthCard>
          <BrandLogo size="lg" clickable={false} />

          <Box>
            <Heading size="2xl">Welcome back</Heading>
            <Text color="app.muted" mt="2">
              Sign in to continue to your SmartEvent workspace.
            </Text>
          </Box>

          <Stack as="form" gap="4" onSubmit={handleSubmit}>
            <Field.Root invalid={Boolean(errors.email)}>
              <Field.Label>Email</Field.Label>
              <Input
                name="email"
                type="email"
                value={form.email}
                onChange={updateField}
                autoComplete="email"
                placeholder="you@example.com"
                {...darkFieldProps}
              />
              <Field.ErrorText>{errors.email}</Field.ErrorText>
            </Field.Root>

            <Field.Root invalid={Boolean(errors.password)}>
              <Field.Label>Password</Field.Label>
              <Input
                name="password"
                type="password"
                value={form.password}
                onChange={updateField}
                autoComplete="current-password"
                placeholder="Enter your password"
                {...darkFieldProps}
              />
              <Field.ErrorText>{errors.password}</Field.ErrorText>
            </Field.Root>

            <Button type="submit" loading={isLoading} mt="2">
              Login
            </Button>
          </Stack>

          <GoogleAuthButton />

          <Text color="app.muted" fontSize="sm">
            New here?{" "}
            <Text as={Link} to="/register" color="app.accent" fontWeight="700">
              Create an account
            </Text>
          </Text>
        </AuthCard>
      </Center>
    </PageTransition>
  );
}
