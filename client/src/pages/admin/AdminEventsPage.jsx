import {
  Badge,
  Box,
  Button,
  Container,
  HStack,
  Image,
  NativeSelect,
  SimpleGrid,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { FiStar, FiTrash2 } from "react-icons/fi";
import CapacityProgress from "../../components/common/CapacityProgress";
import ConfirmModal from "../../components/common/ConfirmModal";
import EmptyState from "../../components/common/EmptyState";
import PageHeader from "../../components/common/PageHeader";
import PageTransition from "../../components/common/PageTransition";
import Pagination from "../../components/common/Pagination";
import StatusBadge from "../../components/common/StatusBadge";
import { darkSelectProps } from "../../components/common/formStyles";
import { toaster } from "../../components/common/toaster";
import { eventService } from "../../services/event.service";
import getAssetUrl from "../../utils/getAssetUrl";

const statuses = ["draft", "pending_approval", "published", "cancelled", "completed", "rejected"];

export default function AdminEventsPage() {
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadEvents = () => {
    setIsLoading(true);
    eventService
      .getAdminEvents({ page, limit: 10, sort: "newest" })
      .then((response) => {
        setEvents(response.data?.events || []);
        setPagination(response.data?.pagination || null);
      })
      .catch((error) => toaster.create({ title: error.response?.data?.message || "Unable to load events", type: "error" }))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    loadEvents();
  }, [page]);

  const updateStatus = async (eventId, status) => {
    try {
      const response = await eventService.updateEventStatus(eventId, status);
      setEvents((current) => current.map((event) => (event._id === eventId ? response.data.event : event)));
      toaster.create({ title: "Event status updated", type: "success" });
    } catch (error) {
      toaster.create({ title: error.response?.data?.message || "Unable to update status", type: "error" });
    }
  };

  const toggleFeatured = async (eventId) => {
    try {
      const response = await eventService.toggleFeatured(eventId);
      setEvents((current) => current.map((event) => (event._id === eventId ? response.data.event : event)));
      toaster.create({ title: "Featured status updated", type: "success" });
    } catch (error) {
      toaster.create({ title: error.response?.data?.message || "Unable to update featured status", type: "error" });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await eventService.deleteEvent(deleteTarget._id);
      toaster.create({ title: "Event deleted", type: "success" });
      setDeleteTarget(null);
      loadEvents();
    } catch (error) {
      toaster.create({ title: error.response?.data?.message || "Unable to delete event", type: "error" });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <PageTransition>
      <Container maxW="1180px" py={{ base: "8", md: "12" }}>
        <Stack gap="8">
          <PageHeader title="Admin Events" subtitle="Review all events, moderate status, feature listings, and inspect organizer ownership." />

          {isLoading ? (
            <Stack gap="3">
              {Array.from({ length: 5 }).map((_, index) => (
                <Box key={index} h="96px" borderWidth="1px" borderColor="app.border" borderRadius="8px" bg="bg.subtle" />
              ))}
            </Stack>
          ) : events.length === 0 ? (
            <EmptyState title="No events found" description="Events created by organizers will appear here." />
          ) : (
            <Stack gap="3">
              {events.map((event) => (
                <Box key={event._id} borderWidth="1px" borderColor="app.border" borderRadius="8px" bg="bg.subtle" p="4">
                  <SimpleGrid columns={{ base: 1, lg: 6 }} gap="4" alignItems="center">
                    <AdminEventThumb event={event} />
                    <Stack gap="1" gridColumn={{ lg: "span 2" }}>
                      <HStack gap="2" flexWrap="wrap">
                        <Text fontWeight="900" fontSize="lg">
                          {event.title}
                        </Text>
                        {event.isFeatured && (
                          <Badge bg="amber.400" color="#181107">
                            Featured
                          </Badge>
                        )}
                      </HStack>
                      <Text color="app.muted" fontSize="sm">
                        {event.category?.name || "Uncategorized"} - {event.organizer?.name || "Unknown organizer"} - {event.organizer?.email || "No email"}
                      </Text>
                    </Stack>

                    <CapacityProgress bookedTickets={event.bookedTickets} capacity={event.capacity} />

                    <Stack gap="2">
                      <StatusBadge status={event.status} />
                      <NativeSelect.Root>
                        <NativeSelect.Field value={event.status} onChange={(changeEvent) => updateStatus(event._id, changeEvent.target.value)} {...darkSelectProps}>
                          {statuses.map((status) => (
                            <option key={status} value={status}>
                              {status.replace(/_/g, " ")}
                            </option>
                          ))}
                        </NativeSelect.Field>
                        <NativeSelect.Indicator />
                      </NativeSelect.Root>
                    </Stack>

                    <HStack justify={{ base: "stretch", lg: "flex-end" }}>
                      <Button size="sm" variant="outline" onClick={() => toggleFeatured(event._id)} flex={{ base: 1, lg: "initial" }}>
                        <FiStar />
                        {event.isFeatured ? "Unfeature" : "Feature"}
                      </Button>
                      <Button size="sm" variant="ghost" color="red.300" onClick={() => setDeleteTarget(event)} flex={{ base: 1, lg: "initial" }}>
                        <FiTrash2 />
                        Delete
                      </Button>
                    </HStack>
                  </SimpleGrid>
                </Box>
              ))}
              <Pagination pagination={pagination} onPageChange={setPage} />
            </Stack>
          )}
        </Stack>
      </Container>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete event"
        description={`Delete "${deleteTarget?.title || "this event"}"? This cannot be undone.`}
        isLoading={isDeleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </PageTransition>
  );
}

function AdminEventThumb({ event }) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageUrl = getAssetUrl(event?.image);

  return (
    <Box w={{ base: "100%", lg: "96px" }} h="72px" borderRadius="8px" overflow="hidden" bg="app.panel">
      {imageUrl && !imageFailed ? (
        <Image src={imageUrl} alt={event?.title || "Event"} w="100%" h="100%" objectFit="cover" onError={() => setImageFailed(true)} />
      ) : (
        <Box w="100%" h="100%" bg="linear-gradient(135deg, rgba(53,208,167,0.22), rgba(242,184,75,0.16))" />
      )}
    </Box>
  );
}
