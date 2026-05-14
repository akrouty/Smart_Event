import { Container, SimpleGrid, Skeleton, Stack } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { FiCalendar, FiCreditCard, FiDollarSign, FiGrid, FiPlus, FiTag } from "react-icons/fi";
import ChartCard from "../../components/dashboard/ChartCard";
import DashboardSection from "../../components/dashboard/DashboardSection";
import QuickActionCard from "../../components/dashboard/QuickActionCard";
import RecentActivityCard from "../../components/dashboard/RecentActivityCard";
import StatCard from "../../components/dashboard/StatCard";
import PageHeader from "../../components/common/PageHeader";
import PageTransition from "../../components/common/PageTransition";
import { toaster } from "../../components/common/toaster";
import { dashboardService } from "../../services/dashboard.service";
import formatPrice from "../../utils/formatPrice";
import { useAuthStore } from "../../store/auth.store";

const money = (value) => formatPrice(value);

export default function OrganizerDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    dashboardService.getOrganizerDashboard()
      .then((response) => setDashboard(response.data.dashboard))
      .catch((error) => toaster.create({ title: error.response?.data?.message || "Unable to load dashboard", type: "error" }))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <Container maxW="1200px" px={{ base: 4, md: 8 }} py="10"><Skeleton h="620px" borderRadius="8px" /></Container>;

  return (
    <PageTransition>
      <Container maxW="1200px" px={{ base: 4, md: 8 }} py={{ base: 6, md: 10 }}>
        <Stack gap="9">
          <PageHeader title="Organizer Dashboard" subtitle={`Welcome, ${user?.name || user?.email || "there"}. Create events, monitor reservations, and manage attendee check-ins.`} />
          <SimpleGrid columns={{ base: 1, md: 2, xl: 5 }} gap="5">
            <StatCard label="Events" value={dashboard?.totalEvents} icon={FiGrid} />
            <StatCard label="Published" value={dashboard?.publishedEvents} icon={FiCalendar} />
            <StatCard label="Bookings" value={dashboard?.totalBookings} icon={FiCreditCard} />
            <StatCard label="Tickets sold" value={dashboard?.totalTicketsSold} icon={FiTag} />
            <StatCard label="Revenue" value={money(dashboard?.totalRevenue)} icon={FiDollarSign} />
          </SimpleGrid>
          <DashboardSection title="Quick Actions">
            <SimpleGrid columns={{ base: 1, md: 3 }} gap="5">
              <QuickActionCard title="My Events" description="Manage your event catalog." to="/organizer/events" icon={FiGrid} />
              <QuickActionCard title="Create Event" description="Publish a new event." to="/organizer/events/create" icon={FiPlus} />
              <QuickActionCard title="Public Events" description="Preview discovery." to="/events" icon={FiCalendar} />
            </SimpleGrid>
          </DashboardSection>
          <SimpleGrid columns={{ base: 1, lg: 2 }} gap="5">
            <ChartCard title="Revenue by Month" data={dashboard?.revenueByMonth || []} />
            <ChartCard title="Bookings by Status" data={dashboard?.bookingsByStatus || []} type="pie" xKey="status" yKey="count" />
            <RecentActivityCard title="Top Events" items={dashboard?.topEvents || []} getPrimary={(i) => i.title} getSecondary={(i) => `${i.ticketsSold} tickets - ${money(i.revenue)}`} />
            <RecentActivityCard title="Recent Bookings" items={dashboard?.recentBookings || []} getPrimary={(i) => i.eventSnapshot?.title} getSecondary={(i) => `${i.attendee?.name || i.user?.name || "Attendee"} - ${i.status}`} />
            <RecentActivityCard title="Upcoming Events" items={dashboard?.upcomingEvents || []} getPrimary={(i) => i.title} getSecondary={(i) => new Date(i.startDate).toLocaleDateString()} />
          </SimpleGrid>
        </Stack>
      </Container>
    </PageTransition>
  );
}
