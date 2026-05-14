import {
  Badge,
  Box,
  Button,
  Card,
  HStack,
  Image,
  Stack,
  Text,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiCalendar, FiHeart, FiMapPin } from "react-icons/fi";
import CapacityProgress from "../common/CapacityProgress";
import StatusBadge from "../common/StatusBadge";
import { toaster } from "../common/toaster";
import { favoriteService } from "../../services/favorite.service";
import { useAuthStore } from "../../store/auth.store";
import formatPrice from "../../utils/formatPrice";
import getAssetUrl from "../../utils/getAssetUrl";

const MotionCard = motion.create(Card.Root);
const MotionButton = motion.create(Button);

const formatDate = (value) => {
  if (!value) return "Date TBA";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
};

export default function EventCard({ event, dashboard = false, actions, showFavorite = false, initialFavorite = false, onFavoriteChange }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [imageFailed, setImageFailed] = useState(false);
  const [isFavorite, setIsFavorite] = useState(initialFavorite);
  const [isToggling, setIsToggling] = useState(false);
  const location = event?.location || {};
  const detailsPath = `/events/${event?.slug || event?._id}`;
  const imageUrl = getAssetUrl(event?.image);

  const toggleFavorite = async () => {
    if (!isAuthenticated) {
      toaster.create({ title: "Login to save favorites", type: "info" });
      navigate("/login");
      return;
    }
    setIsToggling(true);
    try {
      if (isFavorite) {
        await favoriteService.removeFavorite(event._id);
        setIsFavorite(false);
        onFavoriteChange?.(event, false);
        toaster.create({ title: "Removed from favorites", type: "success" });
      } else {
        await favoriteService.addFavorite(event._id);
        setIsFavorite(true);
        onFavoriteChange?.(event, true);
        toaster.create({ title: "Added to favorites", type: "success" });
      }
    } catch (error) {
      toaster.create({ title: error.response?.data?.message || "Unable to update favorite", type: "error" });
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <MotionCard
      variant="outline"
      overflow="hidden"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3, scale: 1.01 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      h="100%"
    >
      <Box position="relative" aspectRatio="16/10" bg="app.panel">
        {imageUrl && !imageFailed ? (
          <Image
            src={imageUrl}
            alt={event?.title || "Event"}
            w="100%"
            h="100%"
            objectFit="cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <Box w="100%" h="100%" bg="linear-gradient(135deg, rgba(53,208,167,0.22), rgba(242,184,75,0.16))" />
        )}
        <HStack position="absolute" top="3" left="3" right="3" justify="space-between" align="start">
          {event?.isFeatured ? (
            <Badge bg="amber.400" color="#181107" borderRadius="999px" px="2.5" py="1">
              Featured
            </Badge>
          ) : (
            <span />
          )}
          {dashboard && <StatusBadge status={event?.status} />}
        </HStack>
        {showFavorite && (
          <MotionButton
            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
            position="absolute"
            bottom="3"
            right="3"
            size="sm"
            minW="40px"
            h="40px"
            borderRadius="999px"
            bg={isFavorite ? "app.accent" : { _light: "rgba(255,255,255,0.92)", _dark: "rgba(0,0,0,0.50)" }}
            color={isFavorite ? "accent.onPrimary" : { _light: "gray.700", _dark: "white" }}
            borderWidth="1px"
            borderColor={isFavorite ? "app.accent" : { _light: "rgba(15,23,42,0.12)", _dark: "rgba(255,255,255,0.24)" }}
            boxShadow="0 12px 30px rgba(0,0,0,0.22)"
            loading={isToggling}
            onClick={toggleFavorite}
            whileHover={{ scale: 1.05 }}
            _hover={{ bg: isFavorite ? "accent.primaryHover" : "accent.soft", color: isFavorite ? "accent.onPrimary" : "app.accent" }}
          >
            <FiHeart fill={isFavorite ? "currentColor" : "none"} />
          </MotionButton>
        )}
      </Box>

      <Card.Body gap="4">
        <Stack gap="2">
          <Text color="app.accent" fontSize="sm" fontWeight="800">
            {event?.category?.name || "Uncategorized"}
          </Text>
          <Text fontSize="xl" fontWeight="800" lineHeight="1.2" lineClamp="2">
            {event?.title || "Untitled event"}
          </Text>
          <HStack color="app.muted" fontSize="sm" gap="2">
            <FiCalendar />
            <Text>{formatDate(event?.startDate)}</Text>
          </HStack>
          <HStack color="app.muted" fontSize="sm" gap="2">
            <FiMapPin />
            <Text lineClamp="1">
              {[location.city, location.country].filter(Boolean).join(", ") || "Location TBA"}
            </Text>
          </HStack>
        </Stack>

        <CapacityProgress bookedTickets={event?.bookedTickets} capacity={event?.capacity} />

        <HStack justify="space-between" gap="3" mt="auto">
          <Box>
            <Text color="app.muted" fontSize="xs">
              From
            </Text>
            <Text fontWeight="900">{formatPrice(event?.price)}</Text>
          </Box>
          <Button as={Link} to={detailsPath} size="sm" variant="outline">
            Details
          </Button>
        </HStack>
        {actions}
      </Card.Body>
    </MotionCard>
  );
}
