import { Box, Button, Container, HStack, NativeSelect, Skeleton, Stack } from "@chakra-ui/react";
import { useEffect, useMemo, useState } from "react";
import BookingCard from "../../components/bookings/BookingCard";
import ConfirmModal from "../../components/common/ConfirmModal";
import EmptyState from "../../components/common/EmptyState";
import PageHeader from "../../components/common/PageHeader";
import PageTransition from "../../components/common/PageTransition";
import Pagination from "../../components/common/Pagination";
import { darkSelectProps } from "../../components/common/formStyles";
import { toaster } from "../../components/common/toaster";
import { bookingService } from "../../services/booking.service";

const statusOptions = ["", "confirmed", "cancelled", "checked_in"];

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const params = useMemo(() => ({ page, limit: 8, ...(status ? { status } : {}) }), [page, status]);

  const loadBookings = () => {
    setIsLoading(true);
    return bookingService
      .getMyBookings(params)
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

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setIsCancelling(true);
    try {
      const response = await bookingService.cancelBooking(cancelTarget._id);
      setBookings((current) => current.map((booking) => (booking._id === cancelTarget._id ? response.data.booking : booking)));
      toaster.create({ title: "Booking cancelled", type: "success" });
      setCancelTarget(null);
      loadBookings();
    } catch (error) {
      toaster.create({ title: error.response?.data?.message || "Unable to cancel booking", type: "error" });
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <PageTransition>
      <Container maxW="1180px" py={{ base: "8", md: "12" }}>
        <Stack gap="8">
          <PageHeader title="My Bookings" subtitle="Review your reservations, ticket codes, and booking status." />
          <HStack justify="space-between" align="center" flexWrap="wrap">
            <Box maxW="240px" w="100%">
              <NativeSelect.Root>
                <NativeSelect.Field
                  value={status}
                  onChange={(event) => {
                    setStatus(event.target.value);
                    setPage(1);
                  }}
                  {...darkSelectProps}
                >
                  {statusOptions.map((option) => (
                    <option key={option || "all"} value={option}>
                      {option ? option.replace(/_/g, " ") : "All statuses"}
                    </option>
                  ))}
                </NativeSelect.Field>
                <NativeSelect.Indicator />
              </NativeSelect.Root>
            </Box>
            <Button variant="ghost" onClick={() => { setStatus(""); setPage(1); }}>Reset</Button>
          </HStack>

          {isLoading ? (
            <Stack gap="4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} h="170px" borderRadius="8px" />
              ))}
            </Stack>
          ) : bookings.length === 0 ? (
            <EmptyState title="No bookings found" description="Reserved events will appear here." />
          ) : (
            <>
              <Stack gap="4">
                {bookings.map((booking) => (
                  <BookingCard key={booking._id} booking={booking} onCancel={setCancelTarget} isCancelling={isCancelling && cancelTarget?._id === booking._id} />
                ))}
              </Stack>
              <Pagination pagination={pagination} onPageChange={setPage} />
            </>
          )}
        </Stack>
      </Container>

      <ConfirmModal
        isOpen={Boolean(cancelTarget)}
        title="Cancel booking"
        description={`Cancel booking ${cancelTarget?.ticketCode || ""}? Tickets will be released back to the event.`}
        confirmLabel="Cancel booking"
        isLoading={isCancelling}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleCancel}
      />
    </PageTransition>
  );
}
