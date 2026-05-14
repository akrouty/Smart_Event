import { Box, Card, HStack, Heading, Text } from "@chakra-ui/react";
import { motion } from "framer-motion";

const MotionCard = motion.create(Card.Root);

export default function StatCard({ label, value, icon, accent = "app.accent" }) {
  const Icon = icon;
  return (
    <MotionCard
      variant="outline"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3, scale: 1.01 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      <Card.Body>
        <HStack justify="space-between" align="start">
          <Box>
            <Text color="app.muted" fontSize="sm">{label}</Text>
            <Heading size="2xl" mt="2">{value ?? 0}</Heading>
          </Box>
          {Icon && (
            <Box color={accent} fontSize="28px">
              <Icon />
            </Box>
          )}
        </HStack>
      </Card.Body>
    </MotionCard>
  );
}
