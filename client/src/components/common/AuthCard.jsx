import { Card } from "@chakra-ui/react";

export default function AuthCard({ children }) {
  return (
    <Card.Root
      w="full"
      maxW="460px"
      variant="outline"
      bg="app.surface"
      color="app.text"
      borderColor="app.border"
      boxShadow="0 18px 50px rgba(0,0,0,0.34)"
    >
      <Card.Body gap="5">{children}</Card.Body>
    </Card.Root>
  );
}
