import { Box, HStack, Progress, Text } from "@chakra-ui/react";

export default function CapacityProgress({ bookedTickets = 0, capacity = 0, showLabel = true }) {
  const total = Math.max(Number(capacity) || 0, 0);
  const booked = Math.min(Math.max(Number(bookedTickets) || 0, 0), total);
  const available = Math.max(total - booked, 0);
  const percent = total ? Math.round((booked / total) * 100) : 0;
  const soldOut = total > 0 && available === 0;

  return (
    <Box>
      {showLabel && (
        <HStack justify="space-between" mb="2" color="app.muted" fontSize="sm">
          <Text>{booked}/{total} booked</Text>
          <Text color={soldOut ? "red.300" : "app.accent"} fontWeight="700">
            {soldOut ? "Sold out" : `${available} available`}
          </Text>
        </HStack>
      )}
      <Progress.Root value={percent} size="sm" borderRadius="999px" bg="app.panel">
        <Progress.Track>
          <Progress.Range bg={soldOut ? "red.400" : "app.accent"} />
        </Progress.Track>
      </Progress.Root>
    </Box>
  );
}
