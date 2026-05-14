import { Container, SimpleGrid, Skeleton, Stack } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { FiCalendar, FiCreditCard, FiHeart, FiTag, FiXCircle } from "react-icons/fi";
import ChartCard from "../../components/dashboard/ChartCard";
import DashboardSection from "../../components/dashboard/DashboardSection";
import QuickActionCard from "../../components/dashboard/QuickActionCard";
import RecentActivityCard from "../../components/dashboard/RecentActivityCard";
import StatCard from "../../components/dashboard/StatCard";
import PageHeader from "../../components/common/PageHeader";
import PageTransition from "../../components/common/PageTransition";
import { toaster } from "../../components/common/toaster";
import { dashboardService } from "../../services/dashboard.service";
import { useAuthStore } from "../../store/auth.store";

export default function UserDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    dashboardService.getUserDashboard()
      .then((response) => setDashboard(response.data.dashboard))
      .catch((error) => toaster.create({ title: error.response?.data?.message || "Unable to load dashboard", type: "error" }))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return <Container maxW="1200px" px={{ base: 4, md: 8 }} py="10"><Skeleton h="520px" borderRadius="8px" /></Container>;
  }

  const statusData = [
    { status: "confirmed", count: dashboard?.activeTickets || 0 },
    { status: "cancelled", count: dashboard?.cancelledBookings || 0 },
    { status: "checked in", count: dashboard?.checkedInTickets || 0 },
  ];

  return (
    <PageTransition>
      <Container maxW="1200px" px={{ base: 4, md: 8 }} py={{ base: 6, md: 10 }}>
        <Stack gap="9">
          <PageHeader title="User Dashboard" subtitle={`Welcome, ${user?.name || user?.email || "there"}. Track your reservations, access QR tickets, and manage your favorite events.`} />
          <SimpleGrid columns={{ base: 1, md: 2, xl: 4 }} gap="5">
            <StatCard label="Total bookings" value={dashboard?.totalBookings} icon={FiCreditCard} />
            <StatCard label="Active tickets" value={dashboard?.activeTickets} icon={FiTag} />
            <StatCard label="Cancelled" value={dashboard?.cancelledBookings} icon={FiXCircle} accent="red.300" />
            <StatCard label="Checked in" value={dashboard?.checkedInTickets} icon={FiCalendar} accent="purple.300" />
          </SimpleGrid>
          <DashboardSection title="Quick Actions">
            <SimpleGrid columns={{ base: 1, md: 3 }} gap="5">
              <QuickActionCard title="Browse Events" description="Find published events to attend." to="/events" icon={FiCalendar} />
              <QuickActionCard title="My Bookings" description="Review and cancel reservations." to="/user/bookings" icon={FiCreditCard} />
              <QuickActionCard title="My Tickets" description="Open and download your entry tickets." to="/user/tickets" icon={FiTag} />
              <QuickActionCard title="Favorites" description="Open your saved events." to="/user/favorites" icon={FiHeart} />
            </SimpleGrid>
          </DashboardSection>
          <SimpleGrid columns={{ base: 1, lg: 2 }} gap="5">
            <ChartCard title="Booking Status" data={statusData} type="pie" xKey="status" yKey="count" />
            <RecentActivityCard
              title="Recent Bookings"
              items={dashboard?.recentBookings || []}
              getPrimary={(item) => item.eventSnapshot?.title}
              getSecondary={(item) => `${item.status} - ${item.ticketCode}`}
            />
          </SimpleGrid>
        </Stack>
      </Container>
    </PageTransition>
  );
}
