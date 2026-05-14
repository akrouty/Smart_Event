import { Box, Button, Container, HStack, Skeleton, Stack, Text } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { FiCheckCircle } from "react-icons/fi";
import { useParams } from "react-router-dom";
import BookingStatusBadge from "../../components/bookings/BookingStatusBadge";
import EmptyState from "../../components/common/EmptyState";
import PageHeader from "../../components/common/PageHeader";
import PageTransition from "../../components/common/PageTransition";
import Pagination from "../../components/common/Pagination";
import { toaster } from "../../components/common/toaster";
import { bookingService } from "../../services/booking.service";
import formatPrice from "../../utils/formatPrice";

export default function EventBookingsPage() {
  const { eventId } = useParams();
  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");

  const loadBookings = () => {
    setIsLoading(true);
    bookingService
      .getEventBookings(eventId, { page, limit: 10 })
      .then((response) => {
        setBookings(response.data?.bookings || []);
        setPagination(response.data?.pagination || null);
      })
      .catch((error) => toaster.create({ title: error.response?.data?.message || "Unable to load event bookings", type: "error" }))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, [eventId, page]);

  const markCheckedIn = async (booking) => {
    setUpdatingId(booking._id);
    try {
      const response = await bookingService.updateBookingStatus(booking._id, "checked_in");
      setBookings((current) => current.map((item) => (item._id === booking._id ? response.data.booking : item)));
      toaster.create({ title: "Booking checked in", type: "success" });
    } catch (error) {
      toaster.create({ title: error.response?.data?.message || "Unable to check in booking", type: "error" });
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <PageTransition>
      <Container maxW="1180px" py={{ base: "8", md: "12" }}>
        <Stack gap="8">
          <PageHeader title="Event Bookings" subtitle="Review attendees and check in confirmed ticket holders." />

          {isLoading ? (
            <Stack gap="3">
              {Array.from({ length: 5 }).map((_, index) => <Skeleton key={index} h="110px" borderRadius="8px" />)}
            </Stack>
          ) : bookings.length === 0 ? (
            <EmptyState title="No bookings yet" description="Reservations for this event will appear here." />
          ) : (
            <Stack gap="3">
              {bookings.map((booking) => (
                <Box key={booking._id} borderWidth="1px" borderColor="app.border" borderRadius="8px" bg="bg.subtle" p="4">
                  <HStack justify="space-between" align="start" gap="4" flexWrap="wrap">
                    <Stack gap="1">
                      <Text fontWeight="900">{booking.attendee?.name || booking.user?.name || "Attendee"}</Text>
                      <Text color="app.muted" fontSize="sm">{booking.attendee?.email || booking.user?.email || "No email"}</Text>
                      <Text color="app.muted" fontSize="sm">Ticket {booking.ticketCode}</Text>
                    </Stack>
                    <HStack gap="6" flexWrap="wrap">
                      <Box><Text color="app.muted" fontSize="xs">Quantity</Text><Text fontWeight="800">{booking.quantity}</Text></Box>
                      <Box><Text color="app.muted" fontSize="xs">Total</Text><Text fontWeight="800">{formatPrice(booking.totalPrice)}</Text></Box>
                      <BookingStatusBadge status={booking.status} />
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={booking.status !== "confirmed"}
                        loading={updatingId === booking._id}
                        onClick={() => markCheckedIn(booking)}
                      >
                        <FiCheckCircle />
                        Check in
                      </Button>
                    </HStack>
                  </HStack>
                </Box>
              ))}
              <Pagination pagination={pagination} onPageChange={setPage} />
            </Stack>
          )}
        </Stack>
      </Container>
    </PageTransition>
  );
}
