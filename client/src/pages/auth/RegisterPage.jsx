import { Box, Button, Center, Field, Heading, Input, Stack, Text } from "@chakra-ui/react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../../components/common/AuthCard";
import GoogleAuthButton from "../../components/auth/GoogleAuthButton";
import BrandLogo from "../../components/common/BrandLogo";
import { darkFieldProps, darkSelectProps } from "../../components/common/formStyles";
import PageTransition from "../../components/common/PageTransition";
import { toaster } from "../../components/common/toaster";
import { useAuthStore } from "../../store/auth.store";

const initialForm = {
  name: "",
  email: "",
  password: "",
  role: "user",
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const register = useAuthStore((state) => state.register);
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
    if (form.name.trim().length < 2) nextErrors.name = "Name must be at least 2 characters";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = "Enter a valid email address";
    if (form.password.length < 6) nextErrors.password = "Password must be at least 6 characters";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    try {
      const user = await register(form);
      toaster.create({ title: "Account created. Please verify your email.", type: "success" });
      navigate(getDashboardPath(user.role), { replace: true });
    } catch (error) {
      toaster.create({ title: error.response?.data?.message || "Registration failed", type: "error" });
    }
  };

  return (
    <PageTransition>
      <Center minH="calc(100vh - 73px)" px="4" py="10">
        <AuthCard>
          <BrandLogo size="lg" clickable={false} />

          <Box>
            <Heading size="2xl">Create account</Heading>
            <Text color="app.muted" mt="2">
              Join SmartEvent and open the right workspace for your role.
            </Text>
          </Box>

          <Stack as="form" gap="4" onSubmit={handleSubmit}>
            <Field.Root invalid={Boolean(errors.name)}>
              <Field.Label>Name</Field.Label>
              <Input
                name="name"
                value={form.name}
                onChange={updateField}
                autoComplete="name"
                placeholder="Your full name"
                {...darkFieldProps}
              />
              <Field.ErrorText>{errors.name}</Field.ErrorText>
            </Field.Root>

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
                autoComplete="new-password"
                placeholder="Create a password"
                {...darkFieldProps}
              />
              <Field.ErrorText>{errors.password}</Field.ErrorText>
            </Field.Root>

            <Field.Root>
              <Field.Label>Account type</Field.Label>
              <Box
                as="select"
                name="role"
                value={form.role}
                onChange={updateField}
                borderWidth="1px"
                borderRadius="8px"
                h="10"
                px="3"
                {...darkSelectProps}
              >
                <option value="user">User</option>
                <option value="organizer">Organizer</option>
              </Box>
            </Field.Root>

            <Button type="submit" loading={isLoading} mt="2">
              Register
            </Button>
          </Stack>

          <GoogleAuthButton label="Continue with Google" />

          <Text color="app.muted" fontSize="sm">
            Already have an account?{" "}
            <Text as={Link} to="/login" color="app.accent" fontWeight="700">
              Login
            </Text>
          </Text>
        </AuthCard>
      </Center>
    </PageTransition>
  );
}
