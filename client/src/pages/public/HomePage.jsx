import {
  Box,
  Button,
  Container,
  Heading,
  HStack,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import EventCard from "../../components/cards/EventCard";
import PageTransition from "../../components/common/PageTransition";
import { categoryService } from "../../services/category.service";
import { eventService } from "../../services/event.service";

const MotionBox = motion.create(Box);

export default function HomePage() {
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      eventService.getEvents({ isFeatured: true, limit: 3, sort: "date_asc" }),
      categoryService.getCategories(),
    ])
      .then(([eventsResponse, categoriesResponse]) => {
        setFeaturedEvents(eventsResponse.data?.events || []);
        setCategories(categoriesResponse.data?.categories || []);
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <PageTransition>
      <Box borderBottomWidth="1px" borderColor="app.border" bg="bg.glass">
        <Container maxW="1180px" py={{ base: "14", md: "20" }}>
          <MotionBox
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            maxW="820px"
          >
            <Text
              color="app.accent"
              fontWeight="800"
              mb="6"
              fontSize="xl"
              letterSpacing="0.02em"
            >
              Smart Event & Ticketing Platform
            </Text>
            <Heading size={{ base: "3xl", md: "5xl" }} lineHeight="1.05">
              Discover events across Tunisia, reserve tickets in seconds, and
              manage entry with confidence.
            </Heading>
            <Text color="app.muted" fontSize={{ base: "md", md: "lg" }} mt="5">
              Explore concerts, workshops, business events, cultural
              experiences, and more across Tunisia. Reserve your ticket, save
              your QR code, and manage everything from your personal dashboard.
            </Text>
            <HStack mt="8" gap="3" flexWrap="wrap">
              <Button as={Link} to="/events">
                Explore Events
              </Button>
              <Button as={Link} to="/organizer/events/create" variant="outline">
                Create Event
              </Button>
            </HStack>
          </MotionBox>
        </Container>
      </Box>

      <Container maxW="1180px" py="10">
        <Stack gap="12">
          <SimpleGrid columns={{ base: 1, md: 3 }} gap="5">
            {[
              [
                "Published events",
                "Browse live experiences ready for booking.",
              ],
              [
                "QR tickets",
                "Confirmed bookings generate scannable ticket payloads.",
              ],
              [
                "Role dashboards",
                "Users, organizers, and admins each get focused workflows.",
              ],
            ].map(([title, description]) => (
              <Box
                key={title}
                p="5"
                borderWidth="1px"
                borderColor="app.border"
                borderRadius="8px"
                bg="bg.subtle"
              >
                <Heading size="md">{title}</Heading>
                <Text color="app.muted" mt="2" fontSize="sm">
                  {description}
                </Text>
              </Box>
            ))}
          </SimpleGrid>

          <Box>
            <Heading size="xl">Featured Events</Heading>
            <Text color="app.muted" mt="2">
              Highlighted experiences from the public catalog.
            </Text>
            {isLoading ? (
              <SimpleGrid columns={{ base: 1, md: 3 }} gap="5" mt="5">
                {[0, 1, 2].map((item) => (
                  <Skeleton key={item} h="360px" borderRadius="8px" />
                ))}
              </SimpleGrid>
            ) : featuredEvents.length === 0 ? (
              <Box
                mt="5"
                p="6"
                borderWidth="1px"
                borderColor="app.border"
                borderRadius="8px"
                bg="bg.subtle"
              >
                <Text color="app.muted">No featured events yet.</Text>
              </Box>
            ) : (
              <SimpleGrid columns={{ base: 1, md: 3 }} gap="5" mt="5">
                {featuredEvents.map((event) => (
                  <EventCard key={event._id} event={event} showFavorite />
                ))}
              </SimpleGrid>
            )}
          </Box>

          <Box>
            <Heading size="xl">Categories</Heading>
            <SimpleGrid columns={{ base: 2, md: 4 }} gap="4" mt="5">
              {categories.slice(0, 8).map((category) => (
                <Box
                  key={category._id}
                  p="4"
                  borderWidth="1px"
                  borderColor="app.border"
                  borderRadius="8px"
                  bg="app.surface"
                >
                  <Text fontWeight="900">{category.name}</Text>
                  <Text color="app.muted" fontSize="sm" mt="1" lineClamp="2">
                    {category.description || "Explore events in this category."}
                  </Text>
                </Box>
              ))}
            </SimpleGrid>
          </Box>
        </Stack>
      </Container>
    </PageTransition>
  );
}
