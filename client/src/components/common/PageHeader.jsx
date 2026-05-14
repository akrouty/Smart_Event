import { Box, Button, Flex, Heading, Text } from "@chakra-ui/react";

export default function PageHeader({ title, subtitle, actionLabel, actionTo, actionIcon, as, onAction }) {
  return (
    <Flex align={{ base: "stretch", md: "end" }} justify="space-between" gap="4" direction={{ base: "column", md: "row" }}>
      <Box>
        <Heading size={{ base: "2xl", md: "3xl" }}>{title}</Heading>
        {subtitle && (
          <Text color="app.muted" mt="3" maxW="680px">
            {subtitle}
          </Text>
        )}
      </Box>
      {actionLabel && (
        <Button as={as} to={actionTo} onClick={onAction} alignSelf={{ base: "stretch", md: "auto" }}>
          {actionIcon}
          {actionLabel}
        </Button>
      )}
    </Flex>
  );
}
