import { Box, Button, Heading, Text } from "@chakra-ui/react";

export default function EmptyState({ title, description, actionLabel, onAction, actionTo, as }) {
  return (
    <Box
      borderWidth="1px"
      borderColor="app.border"
      borderRadius="8px"
      bg="bg.glass"
      px="6"
      py="10"
      textAlign="center"
    >
      <Heading size="lg">{title}</Heading>
      {description && (
        <Text color="app.muted" mt="3" maxW="520px" mx="auto">
          {description}
        </Text>
      )}
      {actionLabel && (
        <Button mt="6" onClick={onAction} as={as} to={actionTo}>
          {actionLabel}
        </Button>
      )}
    </Box>
  );
}
