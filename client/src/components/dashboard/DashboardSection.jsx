import { Box, Heading, Text } from "@chakra-ui/react";

export default function DashboardSection({ title, subtitle, children }) {
  return (
    <Box>
      <Heading size="lg">{title}</Heading>
      {subtitle && <Text color="app.muted" mt="2">{subtitle}</Text>}
      <Box mt="5">{children}</Box>
    </Box>
  );
}
