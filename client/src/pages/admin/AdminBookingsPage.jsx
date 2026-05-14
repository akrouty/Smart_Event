import { Box, Button, Container, HStack, NativeSelect, Skeleton, Stack, Text } from "@chakra-ui/react";
import { useEffect, useMemo, useState } from "react";
import BookingStatusBadge from "../../components/bookings/BookingStatusBadge";
import EmptyState from "../../components/common/EmptyState";
import PageHeader from "../../components/common/PageHeader";
import PageTransition from "../../components/common/PageTransition";
import Pagination from "../../components/common/Pagination";
import { darkSelectProps } from "../../components/common/formStyles";
import { toaster } from "../../components/common/toaster";
import { bookingService } from "../../services/booking.service";
import formatPrice from "../../utils/formatPrice";

const statuses = ["", "confirmed", "cancelled", "checked_in"];
const mutableStatuses = ["confirmed", "cancelled", "checked_in"];

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");

  const params = useMemo(() => ({ page, limit: 10, ...(status ? { status } : {}) }), [page, status]);

  const loadBookings = () => {
    setIsLoading(true);
    bookingService
      .getAdminBookings(params)
      .then((response) => {
        setBookings(response.data?.bookings || []);
        setPagination(response.data?.pagination || null);
      })
      .catch((error) => toaster.create({ title: error.response?.data?.message || "Unable to load bookings", type: "error" }))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, [params]);

  const updateStatus = async (bookingId, nextStatus) => {
    setUpdatingId(bookingId);
    try {
      const response = await bookingService.updateBookingStatus(bookingId, nextStatus);
      setBookings((current) => current.map((booking) => (booking._id === bookingId ? response.data.booking : booking)));
      toaster.create({ title: "Booking status updated", type: "success" });
    } catch (error) {
      toaster.create({ title: error.response?.data?.message || "Unable to update booking", type: "error" });
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <PageTransition>
      <Container maxW="1180px" py={{ base: "8", md: "12" }}>
        <Stack gap="8">
          <PageHeader title="Admin Bookings" subtitle="Monitor reservations, attendee details, ticket codes, and booking status." />

          <Box maxW="240px">
            <NativeSelect.Root>
              <NativeSelect.Field
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
                {...darkSelectProps}
              >
                {statuses.map((option) => (
                  <option key={option || "all"} value={option}>
                    {option ? option.replace(/_/g, " ") : "All statuses"}
                  </option>
                ))}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Box>

          {isLoading ? (
            <Stack gap="3">
              {Array.from({ length: 5 }).map((_, index) => <Skeleton key={index} h="120px" borderRadius="8px" />)}
            </Stack>
          ) : bookings.length === 0 ? (
            <EmptyState title="No bookings found" description="All platform bookings will appear here." />
          ) : (
            <Stack gap="3">
              {bookings.map((booking) => (
                <Box key={booking._id} borderWidth="1px" borderColor="app.border" borderRadius="8px" bg="bg.subtle" p="4">
                  <HStack justify="space-between" align="start" gap="4" flexWrap="wrap">
                    <Stack gap="1" maxW="420px">
                      <Text fontWeight="900">{booking.eventSnapshot?.title || booking.event?.title || "Untitled event"}</Text>
                      <Text color="app.muted" fontSize="sm">
                        {booking.attendee?.name || booking.user?.name || "Attendee"} - {booking.attendee?.email || booking.user?.email || "No email"}
                      </Text>
                      <Text color="app.muted" fontSize="sm">
                        Organizer: {booking.organizer?.name || "Unknown"} - Ticket {booking.ticketCode}
                      </Text>
                    </Stack>
                    <HStack gap="5" flexWrap="wrap">
                      <Box><Text color="app.muted" fontSize="xs">Qty</Text><Text fontWeight="800">{booking.quantity}</Text></Box>
                      <Box><Text color="app.muted" fontSize="xs">Total</Text><Text fontWeight="800">{formatPrice(booking.totalPrice)}</Text></Box>
                      <BookingStatusBadge status={booking.status} />
                      <NativeSelect.Root width="170px">
                        <NativeSelect.Field
                          value={booking.status}
                          disabled={Boolean(updatingId)}
                          onChange={(event) => updateStatus(booking._id, event.target.value)}
                          {...darkSelectProps}
                        >
                          {mutableStatuses.map((option) => (
                            <option key={option} value={option}>{option.replace(/_/g, " ")}</option>
                          ))}
                        </NativeSelect.Field>
                        <NativeSelect.Indicator />
                      </NativeSelect.Root>
                      <Button
                        size="sm"
                        variant="outline"
                        loading={updatingId === booking._id}
                        disabled={booking.status !== "confirmed"}
                        onClick={() => updateStatus(booking._id, "checked_in")}
                      >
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
