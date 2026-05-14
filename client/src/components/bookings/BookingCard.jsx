import { Box, Button, Card, HStack, Image, Stack, Text } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FiCalendar, FiMapPin, FiXCircle } from "react-icons/fi";
import { useState } from "react";
import BookingStatusBadge from "./BookingStatusBadge";
import formatPrice from "../../utils/formatPrice";
import getAssetUrl from "../../utils/getAssetUrl";

const MotionCard = motion.create(Card.Root);

const formatDate = (value) => {
  if (!value) return "Date TBA";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
};

export default function BookingCard({ booking, onCancel, isCancelling = false }) {
  const [imageFailed, setImageFailed] = useState(false);
  const snapshot = booking?.eventSnapshot || {};
  const location = snapshot.location || {};
  const imageUrl = getAssetUrl(snapshot.image);
  const canCancel = booking?.status === "confirmed";

  return (
    <MotionCard
      variant="outline"
      overflow="hidden"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3, scale: 1.01 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      <Card.Body>
        <HStack align="stretch" gap="4" flexDirection={{ base: "column", md: "row" }}>
          <Box w={{ base: "100%", md: "180px" }} h={{ base: "160px", md: "130px" }} borderRadius="8px" overflow="hidden" bg="app.panel" flexShrink="0">
            {imageUrl && !imageFailed ? (
              <Image src={imageUrl} alt={snapshot.title || "Event"} w="100%" h="100%" objectFit="cover" onError={() => setImageFailed(true)} />
            ) : (
              <Box w="100%" h="100%" bg="linear-gradient(135deg, rgba(53,208,167,0.22), rgba(242,184,75,0.16))" />
            )}
          </Box>

          <Stack gap="3" flex="1">
            <HStack justify="space-between" align="start" gap="3" flexWrap="wrap">
              <Box>
                <Text fontSize="xl" fontWeight="900" lineHeight="1.2">{snapshot.title || "Untitled event"}</Text>
                <Text color="app.muted" fontSize="sm" mt="1">Ticket {booking?.ticketCode || "Pending"}</Text>
              </Box>
              <BookingStatusBadge status={booking?.status} />
            </HStack>

            <HStack color="app.muted" gap="4" flexWrap="wrap" fontSize="sm">
              <HStack><FiCalendar /><Text>{formatDate(snapshot.date)} {snapshot.startTime || ""}</Text></HStack>
              <HStack><FiMapPin /><Text>{[location.city, location.country].filter(Boolean).join(", ") || "Location TBA"}</Text></HStack>
            </HStack>

            <HStack justify="space-between" gap="3" flexWrap="wrap" mt="auto">
              <HStack gap="5">
                <Box>
                  <Text color="app.muted" fontSize="xs">Quantity</Text>
                  <Text fontWeight="800">{booking?.quantity || 0}</Text>
                </Box>
                <Box>
                  <Text color="app.muted" fontSize="xs">Total</Text>
                  <Text fontWeight="800">{formatPrice(booking?.totalPrice)}</Text>
                </Box>
              </HStack>
              <HStack>
                <Button as={Link} to="/user/tickets" size="sm" variant="outline">View ticket</Button>
                {canCancel && (
                  <Button size="sm" variant="ghost" color="red.300" loading={isCancelling} onClick={() => onCancel?.(booking)}>
                    <FiXCircle />
                    Cancel
                  </Button>
                )}
              </HStack>
            </HStack>
          </Stack>
        </HStack>
      </Card.Body>
    </MotionCard>
  );
}
