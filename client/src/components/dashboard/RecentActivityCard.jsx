import { Card, Heading, Stack, Text } from "@chakra-ui/react";

export default function RecentActivityCard({ title, items = [], getPrimary, getSecondary }) {
  return (
    <Card.Root variant="outline">
      <Card.Body gap="4">
        <Heading size="md">{title}</Heading>
        {items.length === 0 ? (
          <Text color="app.muted">No recent activity</Text>
        ) : (
          <Stack gap="3">
            {items.map((item) => (
              <Stack key={item._id || item.ticketCode || item.title} gap="0" borderBottomWidth="1px" borderColor="app.border" pb="3">
                <Text fontWeight="800">{getPrimary?.(item) || item.title || item.eventSnapshot?.title || "Activity"}</Text>
                <Text color="app.muted" fontSize="sm">{getSecondary?.(item) || item.email || item.status || ""}</Text>
              </Stack>
            ))}
          </Stack>
        )}
      </Card.Body>
    </Card.Root>
  );
}
