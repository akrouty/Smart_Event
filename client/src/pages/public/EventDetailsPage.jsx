import { Badge, Box, Button, Container, Heading, HStack, Image, SimpleGrid, Skeleton, Stack, Text } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { FiCalendar, FiHeart, FiMapPin, FiUser } from "react-icons/fi";
import { useNavigate, useParams } from "react-router-dom";
import BookingModal from "../../components/bookings/BookingModal";
import CapacityProgress from "../../components/common/CapacityProgress";
import EmptyState from "../../components/common/EmptyState";
import PageTransition from "../../components/common/PageTransition";
import { toaster } from "../../components/common/toaster";
import { eventService } from "../../services/event.service";
import { favoriteService } from "../../services/favorite.service";
import { useAuthStore } from "../../store/auth.store";
import formatPrice from "../../utils/formatPrice";
import getAssetUrl from "../../utils/getAssetUrl";

const formatDateTime = (event) => {
  if (!event?.startDate) return "Date TBA";
  const date = new Intl.DateTimeFormat("en", { weekday: "short", month: "long", day: "numeric", year: "numeric" }).format(new Date(event.startDate));
  return [date, event.startTime].filter(Boolean).join(" at ");
};

export default function EventDetailsPage() {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [event, setEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [imageFailed, setImageFailed] = useState(false);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isFavoriteLoading, setIsFavoriteLoading] = useState(false);

  const loadEvent = (options = {}) => {
    const { silent = false } = options;
    if (!silent) {
      setIsLoading(true);
    }
    setError("");
    setImageFailed(false);

    return eventService
      .getEvent(idOrSlug)
      .then((response) => setEvent(response.data?.event || null))
      .catch((fetchError) => {
        const message = fetchError.response?.data?.message || "Unable to load event";
        setError(message);
        toaster.create({ title: message, type: "error" });
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    let active = true;
    loadEvent().finally(() => {
      if (!active) return;
    });
    return () => {
      active = false;
    };
  }, [idOrSlug]);

  useEffect(() => {
    if (!isAuthenticated || !event?._id) {
      setIsFavorite(false);
      return;
    }
    favoriteService.checkFavorite(event._id)
      .then((response) => setIsFavorite(Boolean(response.data?.isFavorite)))
      .catch(() => {});
  }, [isAuthenticated, event?._id]);

  if (isLoading) {
    return (
      <PageTransition>
        <Container maxW="1180px" py="10">
          <Stack gap="6">
            <Skeleton h={{ base: "260px", md: "430px" }} borderRadius="8px" />
            <Skeleton h="42px" maxW="720px" />
            <Skeleton h="180px" />
          </Stack>
        </Container>
      </PageTransition>
    );
  }

  if (error || !event) {
    return (
      <PageTransition>
        <Container maxW="1180px" py="10">
          <EmptyState title="Event not found" description={error || "This event is unavailable."} />
        </Container>
      </PageTransition>
    );
  }

  const imageUrl = getAssetUrl(event?.image);
  const location = event?.location || {};
  const availableTickets = Math.max(Number(event?.capacity || 0) - Number(event?.bookedTickets || 0), 0);
  const isSoldOut = availableTickets <= 0;
  const isPublished = event?.status === "published";

  const handleBookingClick = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (!isPublished || isSoldOut) return;
    setIsBookingOpen(true);
  };

  const bookingButtonText = !isAuthenticated
    ? "Login to book"
    : !isPublished
      ? "Event unavailable"
      : isSoldOut
        ? "Sold out"
        : "Reserve tickets";

  const toggleFavorite = async () => {
    if (!isAuthenticated) {
      toaster.create({ title: "Login to save favorites", type: "info" });
      navigate("/login");
      return;
    }
    setIsFavoriteLoading(true);
    try {
      if (isFavorite) {
        await favoriteService.removeFavorite(event._id);
        setIsFavorite(false);
        toaster.create({ title: "Removed from favorites", type: "success" });
      } else {
        await favoriteService.addFavorite(event._id);
        setIsFavorite(true);
        toaster.create({ title: "Added to favorites", type: "success" });
      }
    } catch (error) {
      toaster.create({ title: error.response?.data?.message || "Unable to update favorite", type: "error" });
    } finally {
      setIsFavoriteLoading(false);
    }
  };

  return (
    <PageTransition>
      <Box bg="bg.glass" borderBottomWidth="1px" borderColor="app.border">
        <Container maxW="1180px" py={{ base: "8", md: "12" }}>
          <Box borderRadius="8px" overflow="hidden" bg="app.panel" minH={{ base: "260px", md: "430px" }}>
            {imageUrl && !imageFailed ? (
              <Image
                src={imageUrl}
                alt={event?.title || "Event"}
                w="100%"
                h={{ base: "260px", md: "430px" }}
                objectFit="cover"
                onError={() => setImageFailed(true)}
              />
            ) : (
              <Box h={{ base: "260px", md: "430px" }} bg="linear-gradient(135deg, rgba(53,208,167,0.25), rgba(242,184,75,0.16))" />
            )}
          </Box>
        </Container>
      </Box>

      <Container maxW="1180px" py="8">
        <SimpleGrid columns={{ base: 1, lg: 3 }} gap="8" alignItems="start">
          <Stack gap="5" gridColumn={{ lg: "span 2" }}>
            <HStack gap="2" flexWrap="wrap">
              <Badge bg="rgba(53,208,167,0.18)" color="app.accent" borderRadius="999px" px="3" py="1">
                {event?.category?.name || "Event"}
              </Badge>
              {event?.isFeatured && (
                <Badge bg="amber.400" color="#181107" borderRadius="999px" px="3" py="1">
                  Featured
                </Badge>
              )}
            </HStack>
            <Heading size={{ base: "3xl", md: "4xl" }}>{event?.title || "Untitled event"}</Heading>
            <Text color="app.muted" fontSize="lg">
              {event?.shortDescription}
            </Text>
            <Text whiteSpace="pre-line" color="app.text" lineHeight="1.8">
              {event?.description}
            </Text>
            {event?.tags?.length > 0 && (
              <HStack gap="2" flexWrap="wrap">
                {event.tags.map((tag) => (
                  <Badge key={tag} variant="outline" color="app.muted" borderColor="app.border">
                    {tag}
                  </Badge>
                ))}
              </HStack>
            )}
          </Stack>

          <Stack gap="5" borderWidth="1px" borderColor="app.border" borderRadius="8px" bg="bg.subtle" p="5">
            <Text fontSize="3xl" fontWeight="900">
              {formatPrice(event?.price)}
            </Text>
            <Stack gap="3" color="app.muted">
              <HStack>
                <FiCalendar />
                <Text>{formatDateTime(event)}</Text>
              </HStack>
              <HStack align="start">
                <FiMapPin />
                <Text>{[location.venue, location.city, location.country].filter(Boolean).join(", ") || "Location TBA"}</Text>
              </HStack>
              <HStack>
                <FiUser />
                <Text>{event?.organizer?.name || "Organizer"}</Text>
              </HStack>
            </Stack>
            <CapacityProgress bookedTickets={event?.bookedTickets} capacity={event?.capacity} />
            <Text color="app.muted" fontSize="sm">
              {availableTickets} tickets available
            </Text>
            <HStack color="app.muted" fontSize="sm" justify="space-between">
              <Text>{event?.views || 0} views</Text>
              <Button
                size="sm"
                borderRadius="999px"
                bg={isFavorite ? "app.accent" : { _light: "white", _dark: "whiteAlpha.200" }}
                color={isFavorite ? "accent.onPrimary" : { _light: "gray.700", _dark: "white" }}
                borderWidth="1px"
                borderColor={isFavorite ? "app.accent" : "app.border"}
                boxShadow="0 10px 26px rgba(0,0,0,0.16)"
                loading={isFavoriteLoading}
                onClick={toggleFavorite}
                aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
                _hover={{ bg: isFavorite ? "accent.primaryHover" : "accent.soft", color: isFavorite ? "accent.onPrimary" : "app.accent" }}
              >
                <FiHeart fill={isFavorite ? "currentColor" : "none"} />
                Favorite
              </Button>
            </HStack>
            <Button onClick={handleBookingClick} disabled={isAuthenticated && (!isPublished || isSoldOut)}>
              {bookingButtonText}
            </Button>
          </Stack>
        </SimpleGrid>
      </Container>
      <BookingModal
        isOpen={isBookingOpen}
        event={event}
        onClose={() => setIsBookingOpen(false)}
        onBooked={() => loadEvent({ silent: true })}
      />
    </PageTransition>
  );
}
