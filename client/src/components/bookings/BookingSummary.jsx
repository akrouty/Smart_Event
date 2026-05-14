import { Box, HStack, Stack, Text } from "@chakra-ui/react";
import formatPrice from "../../utils/formatPrice";

export default function BookingSummary({ event, quantity = 1, totalPrice }) {
  const price = Number(event?.price ?? event?.eventSnapshot?.priceAtBooking ?? 0);
  const total = totalPrice ?? price * Number(quantity || 1);

  return (
    <Box borderWidth="1px" borderColor="app.border" borderRadius="8px" bg="bg.subtle" p="4">
      <Stack gap="3">
        <HStack justify="space-between">
          <Text color="app.muted">Price</Text>
          <Text fontWeight="800">{formatPrice(price)}</Text>
        </HStack>
        <HStack justify="space-between">
          <Text color="app.muted">Quantity</Text>
          <Text fontWeight="800">{quantity}</Text>
        </HStack>
        <HStack justify="space-between" borderTopWidth="1px" borderColor="app.border" pt="3">
          <Text color="app.text" fontWeight="900">Total</Text>
          <Text color="app.accent" fontWeight="900">{formatPrice(total)}</Text>
        </HStack>
      </Stack>
    </Box>
  );
}
