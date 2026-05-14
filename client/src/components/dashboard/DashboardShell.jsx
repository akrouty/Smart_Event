import { Badge, Box, Button, Card, Container, Heading, SimpleGrid, Text } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { FiCalendar, FiCreditCard, FiGrid, FiLock, FiPlus, FiTag } from "react-icons/fi";
import PageTransition from "../common/PageTransition";
import { useAuthStore } from "../../store/auth.store";

const MotionCard = motion.create(Card.Root);

const roleActions = {
  admin: [
    { title: "Manage Events", description: "Review events, update statuses, and feature listings.", to: "/admin/events", icon: FiGrid },
    { title: "Manage Bookings", description: "Monitor reservations, ticket codes, and attendee status.", to: "/admin/bookings", icon: FiCreditCard },
    { title: "Public Events", description: "Check the published event catalog visitors can browse.", to: "/events", icon: FiCalendar },
  ],
  organizer: [
    { title: "My Events", description: "Manage your event catalog, images, and publishing state.", to: "/organizer/events", icon: FiGrid },
    { title: "Create Event", description: "Add a new event with venue, capacity, pricing, and image.", to: "/organizer/events/create", icon: FiPlus },
    { title: "Event Bookings", description: "Open an event from My Events to review attendee bookings.", to: "/organizer/events", icon: FiCreditCard },
  ],
  user: [
    { title: "Browse Events", description: "Discover currently published events.", to: "/events", icon: FiCalendar },
    { title: "My Bookings", description: "Review and cancel your reservations.", to: "/user/bookings", icon: FiCreditCard },
    { title: "My Tickets", description: "View and download your confirmed entry tickets.", to: "/user/tickets", icon: FiTag },
  ],
};

export default function DashboardShell({ title, accent = "app.accent" }) {
  const { user } = useAuthStore();
  const actions = roleActions[user?.role || "user"] || roleActions.user;

  return (
    <PageTransition>
      <Container maxW="1200px" px={{ base: 4, md: 8 }} py={{ base: 6, md: 10 }}>
        <Box mb="8">
          <Badge bg={accent} color="#06100d" mb="4">
            {user?.role || "user"}
          </Badge>
          <Heading size={{ base: "2xl", md: "3xl" }}>{title}</Heading>
          <Text color="app.muted" mt="3" maxW="640px">
            Welcome back, {user?.name || "there"}. Jump into the next useful action for your workspace.
          </Text>
        </Box>

        <SimpleGrid columns={{ base: 1, md: 3 }} gap="5">
          {actions.map((action) => {
            const Icon = action.icon || FiLock;
            return (
              <MotionCard key={action.title} variant="outline" whileHover={action.disabled ? undefined : { y: -4 }} transition={{ duration: 0.18 }}>
                <Card.Body gap="4">
                  <Box color={action.disabled ? "app.muted" : "app.accent"} fontSize="26px">
                    <Icon />
                  </Box>
                  <Box>
                    <Heading size="md">{action.title}</Heading>
                    <Text color="app.muted" mt="2" fontSize="sm">
                      {action.description}
                    </Text>
                  </Box>
                  <Button as={action.disabled ? undefined : Link} to={action.to} disabled={action.disabled} variant={action.disabled ? "outline" : "solid"} mt="auto">
                    {action.disabled ? "Unavailable" : "Open"}
                  </Button>
                </Card.Body>
              </MotionCard>
            );
          })}
        </SimpleGrid>
      </Container>
    </PageTransition>
  );
}
