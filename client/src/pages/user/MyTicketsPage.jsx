import { Container, SimpleGrid, Skeleton, Stack } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import TicketCard from "../../components/bookings/TicketCard";
import EmptyState from "../../components/common/EmptyState";
import PageHeader from "../../components/common/PageHeader";
import PageTransition from "../../components/common/PageTransition";
import { toaster } from "../../components/common/toaster";
import { bookingService } from "../../services/booking.service";

export default function MyTicketsPage() {
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    bookingService
      .getMyBookings({ limit: 100 })
      .then((response) => {
        const ticketBookings = (response.data?.bookings || []).filter((booking) =>
          ["confirmed", "checked_in"].includes(booking.status),
        );
        setBookings(ticketBookings);
      })
      .catch((error) => toaster.create({ title: error.response?.data?.message || "Unable to load tickets", type: "error" }))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <PageTransition>
      <Container maxW="1200px" px={{ base: 4, md: 8 }} py={{ base: 6, md: 10 }}>
        <Stack gap={{ base: 6, md: 8 }}>
          <PageHeader title="My Tickets" subtitle="Keep your active QR tickets ready for smooth event entry." />

          {isLoading ? (
            <SimpleGrid columns={{ base: 1, lg: 2 }} gap="5">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} h="340px" borderRadius="8px" />
              ))}
            </SimpleGrid>
          ) : bookings.length === 0 ? (
            <EmptyState title="No active tickets" description="Reserve a published event to see your tickets here." actionLabel="Browse Events" as={Link} actionTo="/events" />
          ) : (
            <SimpleGrid columns={{ base: 1, xl: 2 }} gap={{ base: 5, md: 6 }} alignItems="start">
              {bookings.map((booking) => (
                <TicketCard key={booking._id} booking={booking} />
              ))}
            </SimpleGrid>
          )}
        </Stack>
      </Container>
    </PageTransition>
  );
}
