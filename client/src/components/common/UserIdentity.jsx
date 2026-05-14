import { Avatar, HStack, Stack, Text } from "@chakra-ui/react";

const getInitials = (user) => {
  const source = user?.name || user?.email || "User";
  const parts = source.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};

const workspaceLabel = (role) => {
  if (role === "admin") return "Admin Workspace";
  if (role === "organizer") return "Organizer Workspace";
  return "User Workspace";
};

export default function UserIdentity({ user, compact = false }) {
  const displayName = user?.name || user?.email || "there";

  return (
    <HStack gap="2.5" minW="0">
      <Avatar.Root size="sm" bg="app.accent" color="accent.onPrimary">
        <Avatar.Fallback>{getInitials(user)}</Avatar.Fallback>
        {user?.avatar && <Avatar.Image src={user.avatar} alt={displayName} />}
      </Avatar.Root>
      {!compact && (
        <Stack gap="0" minW="0">
          <Text fontSize="sm" fontWeight="800" lineClamp="1" maxW={{ base: "120px", xl: "180px" }}>
            Welcome, {displayName}
          </Text>
          <Text color="app.muted" fontSize="xs">
            {workspaceLabel(user?.role)}
          </Text>
        </Stack>
      )}
    </HStack>
  );
}
