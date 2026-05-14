import { Container, SimpleGrid, Skeleton, Stack } from "@chakra-ui/react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import EventCard from "../../components/cards/EventCard";
import EmptyState from "../../components/common/EmptyState";
import PageHeader from "../../components/common/PageHeader";
import PageTransition from "../../components/common/PageTransition";
import { toaster } from "../../components/common/toaster";
import { favoriteService } from "../../services/favorite.service";

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    favoriteService.getMyFavorites()
      .then((response) => setFavorites(response.data?.favorites || []))
      .catch((error) => toaster.create({ title: error.response?.data?.message || "Unable to load favorites", type: "error" }))
      .finally(() => setIsLoading(false));
  }, []);

  const handleFavoriteChange = (event, isFavorite) => {
    if (!isFavorite) {
      setFavorites((current) => current.filter((favorite) => favorite.event?._id !== event._id));
    }
  };

  return (
    <PageTransition>
      <Container maxW="1180px" py={{ base: "8", md: "12" }}>
        <Stack gap="8">
          <PageHeader title="Favorite Events" subtitle="Your saved events for quick access." />
          {isLoading ? (
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="5">
              {Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} h="360px" borderRadius="8px" />)}
            </SimpleGrid>
          ) : favorites.length === 0 ? (
            <EmptyState title="No favorite events" description="Save events with the heart button to find them here." actionLabel="Browse Events" as={Link} actionTo="/events" />
          ) : (
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="5">
              {favorites.map((favorite) => (
                <EventCard
                  key={favorite._id}
                  event={favorite.event}
                  showFavorite
                  initialFavorite
                  onFavoriteChange={handleFavoriteChange}
                />
              ))}
            </SimpleGrid>
          )}
        </Stack>
      </Container>
    </PageTransition>
  );
}
