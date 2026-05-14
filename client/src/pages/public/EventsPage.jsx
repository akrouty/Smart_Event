import {
  Box,
  Button,
  Container,
  Field,
  Grid,
  Heading,
  Input,
  SimpleGrid,
  Text,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import EventCard from "../../components/cards/EventCard";
import AppSelect from "../../components/common/AppSelect";
import EmptyState from "../../components/common/EmptyState";
import EventCardSkeleton from "../../components/common/EventCardSkeleton";
import PageTransition from "../../components/common/PageTransition";
import Pagination from "../../components/common/Pagination";
import { darkFieldProps } from "../../components/common/formStyles";
import { toaster } from "../../components/common/toaster";
import useDebounce from "../../hooks/useDebounce";
import { categoryService } from "../../services/category.service";
import { eventService } from "../../services/event.service";
import { useEventFilterStore } from "../../store/eventFilter.store";

const MotionBox = motion.create(Box);
const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "date_asc", label: "Date: soonest" },
  { value: "date_desc", label: "Date: latest" },
  { value: "popular", label: "Popular" },
];

const cleanParams = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, value]) => value !== "" && value !== null && value !== undefined));

export default function EventsPage() {
  const filters = useEventFilterStore();
  const debouncedSearch = useDebounce(filters.search, 400);
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const query = useMemo(
    () =>
      cleanParams({
        search: debouncedSearch,
        category: filters.category,
        city: filters.city,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        startDate: filters.startDate,
        endDate: filters.endDate,
        sort: filters.sort,
        page: filters.page,
        limit: filters.limit,
      }),
    [debouncedSearch, filters.category, filters.city, filters.minPrice, filters.maxPrice, filters.startDate, filters.endDate, filters.sort, filters.page, filters.limit],
  );

  useEffect(() => {
    categoryService
      .getCategories()
      .then((response) => setCategories(response.data?.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError("");

    eventService
      .getEvents(query)
      .then((response) => {
        if (!active) return;
        setEvents(response.data?.events || []);
        setPagination(response.data?.pagination || null);
      })
      .catch((fetchError) => {
        if (!active) return;
        const message = fetchError.response?.data?.message || "Unable to load events";
        setError(message);
        toaster.create({ title: message, type: "error" });
      })
      .finally(() => active && setIsLoading(false));

    return () => {
      active = false;
    };
  }, [query]);

  const updateFilter = (event) => filters.setFilter(event.target.name, event.target.value);
  const categoryOptions = [
    { value: "", label: "All categories" },
    ...categories.map((category) => ({ value: category.slug, label: category.name })),
  ];
  const totalEvents = pagination?.total ?? events.length;

  return (
    <PageTransition>
      <Box borderBottomWidth="1px" borderColor="app.border" bg="bg.glass">
        <Container maxW="1180px" py={{ base: "10", md: "14" }}>
          <MotionBox initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} maxW="780px">
            <Text color="app.accent" fontWeight="800" mb="3">
              Discover live experiences
            </Text>
            <Heading size={{ base: "3xl", md: "4xl" }}>Find events worth showing up for.</Heading>
            <Text color="app.muted" mt="4" fontSize={{ base: "md", md: "lg" }}>
              Search published events by category, city, date, and price.
            </Text>
          </MotionBox>
        </Container>
      </Box>

      <Container maxW="1200px" px={{ base: 4, md: 8 }} py={{ base: 6, md: 8 }}>
        <Box borderWidth="1px" borderColor="app.border" borderRadius="8px" bg="bg.subtle" p={{ base: 4, md: 5 }} mb="6">
          <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)", xl: "2fr 1.2fr 1fr 0.9fr 0.9fr 1.2fr" }} gap="4" alignItems="end">
            <Field.Root>
              <Field.Label>Search</Field.Label>
              <Input name="search" value={filters.search} onChange={updateFilter} placeholder="Search by title, city, category, or tag" {...darkFieldProps} />
            </Field.Root>
            <AppSelect label="Category" value={filters.category} onChange={(value) => filters.setFilter("category", value)} options={categoryOptions} />
            <Field.Root>
              <Field.Label>City</Field.Label>
              <Input name="city" value={filters.city} onChange={updateFilter} placeholder="City" {...darkFieldProps} />
            </Field.Root>
            <Field.Root>
              <Field.Label>Min price</Field.Label>
              <Input name="minPrice" type="number" min="0" value={filters.minPrice} onChange={updateFilter} {...darkFieldProps} />
            </Field.Root>
            <Field.Root>
              <Field.Label>Max price</Field.Label>
              <Input name="maxPrice" type="number" min="0" value={filters.maxPrice} onChange={updateFilter} {...darkFieldProps} />
            </Field.Root>
            <AppSelect label="Sort" value={filters.sort} onChange={(value) => filters.setFilter("sort", value)} options={sortOptions} />
          </Grid>
          <Box mt="4" display="flex" justifyContent="space-between" alignItems="center" gap="3" flexWrap="wrap">
            <Text color="app.muted" fontSize="sm">{isLoading ? "Searching events..." : `Showing ${totalEvents} events`}</Text>
            <Button variant="ghost" size="sm" onClick={filters.resetFilters}>
              Reset filters
            </Button>
          </Box>
        </Box>

        {isLoading ? (
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="5">
            {Array.from({ length: 6 }).map((_, index) => (
              <EventCardSkeleton key={index} />
            ))}
          </SimpleGrid>
        ) : error ? (
          <EmptyState title="Events could not load" description={error} />
        ) : events.length === 0 ? (
          <EmptyState
            title="No events found"
            description="Try adjusting your filters or check back soon. Only published events are visible here."
            actionLabel="Reset filters"
            onAction={filters.resetFilters}
          />
        ) : (
          <>
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap="5">
              {events.map((event) => (
                <EventCard key={event._id} event={event} showFavorite />
              ))}
            </SimpleGrid>
            <Pagination pagination={pagination} onPageChange={filters.setPage} />
          </>
        )}
      </Container>
    </PageTransition>
  );
}
