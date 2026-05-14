import { Box, Button, Container, HStack, SimpleGrid, Stack } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { FiCreditCard, FiEdit, FiPlus, FiTrash2 } from "react-icons/fi";
import { Link } from "react-router-dom";
import EventCard from "../../components/cards/EventCard";
import ConfirmModal from "../../components/common/ConfirmModal";
import EmptyState from "../../components/common/EmptyState";
import EventCardSkeleton from "../../components/common/EventCardSkeleton";
import PageHeader from "../../components/common/PageHeader";
import PageTransition from "../../components/common/PageTransition";
import Pagination from "../../components/common/Pagination";
import { toaster } from "../../components/common/toaster";
import { eventService } from "../../services/event.service";

export default function OrganizerEventsPage() {
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadEvents = () => {
    setIsLoading(true);
    eventService
      .getMyEvents({ page, limit: 9, sort: "newest" })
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
          <PageHeader
            title="My Events"
            subtitle="Create and manage your event catalog, images, visibility, and capacity."
            actionLabel="Create Event"
            actionIcon={<FiPlus />}
            as={Link}
            actionTo="/organizer/events/create"
          />

          {isLoading ? (
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="5">
              {Array.from({ length: 6 }).map((_, index) => (
                <EventCardSkeleton key={index} />
              ))}
            </SimpleGrid>
          ) : events.length === 0 ? (
            <EmptyState title="No events yet" description="Create your first event to start building your catalog." actionLabel="Create Event" as={Link} actionTo="/organizer/events/create" />
          ) : (
            <>
              <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="5">
                {events.map((event) => (
                  <EventCard
                    key={event._id}
                    event={event}
                    dashboard
                    actions={
                      <HStack pt="2">
                        <Button as={Link} to={`/organizer/events/${event._id}/bookings`} size="sm" variant="outline" flex="1">
                          <FiCreditCard />
                          Bookings
                        </Button>
                        <Button as={Link} to={`/organizer/events/${event._id}/edit`} size="sm" variant="outline" flex="1">
                          <FiEdit />
                          Edit
                        </Button>
                        <Button size="sm" variant="ghost" color="red.300" onClick={() => setDeleteTarget(event)} flex="1">
                          <FiTrash2 />
                          Delete
                        </Button>
                      </HStack>
                    }
                  />
                ))}
              </SimpleGrid>
              <Pagination pagination={pagination} onPageChange={setPage} />
            </>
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
