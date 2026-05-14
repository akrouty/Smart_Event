import { Box, Card, Skeleton, Stack } from "@chakra-ui/react";

export default function EventCardSkeleton() {
  return (
    <Card.Root overflow="hidden" variant="outline">
      <Skeleton height="180px" />
      <Card.Body>
        <Stack gap="3">
          <Skeleton height="18px" width="45%" />
          <Skeleton height="28px" />
          <Skeleton height="16px" width="80%" />
          <Skeleton height="16px" width="70%" />
          <Box pt="2">
            <Skeleton height="36px" />
          </Box>
        </Stack>
      </Card.Body>
    </Card.Root>
  );
}
