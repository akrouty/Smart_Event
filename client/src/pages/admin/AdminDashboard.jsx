import { Container, SimpleGrid, Skeleton, Stack } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { FiCalendar, FiCreditCard, FiDollarSign, FiGrid, FiUsers } from "react-icons/fi";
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

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    dashboardService.getAdminDashboard()
      .then((response) => setDashboard(response.data.dashboard))
      .catch((error) => toaster.create({ title: error.response?.data?.message || "Unable to load dashboard", type: "error" }))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <Container maxW="1200px" px={{ base: 4, md: 8 }} py="10"><Skeleton h="720px" borderRadius="8px" /></Container>;

  return (
    <PageTransition>
      <Container maxW="1200px" px={{ base: 4, md: 8 }} py={{ base: 6, md: 10 }}>
        <Stack gap="9">
          <PageHeader title="Admin Dashboard" subtitle={`Welcome, ${user?.name || user?.email || "there"}. Monitor platform activity, manage events, and review booking performance.`} />
          <SimpleGrid columns={{ base: 1, md: 2, xl: 6 }} gap="5">
            <StatCard label="Users" value={dashboard?.totalUsers} icon={FiUsers} />
            <StatCard label="Organizers" value={dashboard?.totalOrganizers} icon={FiUsers} />
            <StatCard label="Events" value={dashboard?.totalEvents} icon={FiGrid} />
            <StatCard label="Bookings" value={dashboard?.totalBookings} icon={FiCreditCard} />
            <StatCard label="Tickets sold" value={dashboard?.totalTicketsSold} icon={FiCalendar} />
            <StatCard label="Revenue" value={money(dashboard?.totalRevenue)} icon={FiDollarSign} />
          </SimpleGrid>
          <DashboardSection title="Quick Actions">
            <SimpleGrid columns={{ base: 1, md: 3 }} gap="5">
              <QuickActionCard title="Manage Events" description="Moderate events and visibility." to="/admin/events" icon={FiGrid} />
              <QuickActionCard title="Manage Bookings" description="Review bookings and check-ins." to="/admin/bookings" icon={FiCreditCard} />
              <QuickActionCard title="Public Events" description="Browse public catalog." to="/events" icon={FiCalendar} />
            </SimpleGrid>
          </DashboardSection>
          <SimpleGrid columns={{ base: 1, xl: 3 }} gap="5">
            <ChartCard title="Revenue by Month" data={dashboard?.revenueByMonth || []} />
            <ChartCard title="Events by Category" data={dashboard?.eventsByCategory || []} type="bar" xKey="category" yKey="count" />
            <ChartCard title="Bookings by Status" data={dashboard?.bookingsByStatus || []} type="pie" xKey="status" yKey="count" />
            <RecentActivityCard title="Top Organizers" items={dashboard?.topOrganizers || []} getPrimary={(i) => i.organizer} getSecondary={(i) => `${i.ticketsSold} tickets - ${money(i.revenue)}`} />
            <RecentActivityCard title="Top Events" items={dashboard?.topEvents || []} getPrimary={(i) => i.title} getSecondary={(i) => `${i.ticketsSold} tickets - ${money(i.revenue)}`} />
            <RecentActivityCard title="Recent Users" items={dashboard?.recentUsers || []} getPrimary={(i) => i.name} getSecondary={(i) => `${i.role} - ${i.email}`} />
            <RecentActivityCard title="Recent Events" items={dashboard?.recentEvents || []} getPrimary={(i) => i.title} getSecondary={(i) => `${i.status} - ${i.organizer?.name || "Organizer"}`} />
            <RecentActivityCard title="Recent Bookings" items={dashboard?.recentBookings || []} getPrimary={(i) => i.eventSnapshot?.title} getSecondary={(i) => `${i.attendee?.name || i.user?.name || "Attendee"} - ${i.status}`} />
          </SimpleGrid>
        </Stack>
      </Container>
    </PageTransition>
  );
}
