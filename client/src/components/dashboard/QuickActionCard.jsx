import { Box, Button, Card, Heading, Text } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const MotionCard = motion.create(Card.Root);

export default function QuickActionCard({ title, description, to, icon }) {
  const Icon = icon;
  return (
    <MotionCard
      variant="outline"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3, scale: 1.01 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      <Card.Body gap="4">
        {Icon && <Box color="app.accent" fontSize="26px"><Icon /></Box>}
        <Heading size="md">{title}</Heading>
        <Text color="app.muted" fontSize="sm">{description}</Text>
        <Button as={Link} to={to} mt="auto">Open</Button>
      </Card.Body>
    </MotionCard>
  );
}
