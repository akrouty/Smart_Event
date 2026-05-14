import { Box, Container, Stack } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import EventForm from "../../components/forms/EventForm";
import PageHeader from "../../components/common/PageHeader";
import PageTransition from "../../components/common/PageTransition";
import { categoryService } from "../../services/category.service";
import { eventService } from "../../services/event.service";

export default function CreateEventPage() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    categoryService.getCategories().then((response) => setCategories(response.data?.categories || [])).catch(() => {});
  }, []);

  return (
    <PageTransition>
      <Container maxW="1180px" py={{ base: "8", md: "12" }}>
        <Stack gap="8">
          <PageHeader title="Create Event" subtitle="Add event details, ticket capacity, schedule, and image." />
          <Box borderWidth="1px" borderColor="app.border" borderRadius="8px" bg="bg.subtle" p={{ base: "4", md: "6" }}>
            <EventForm
              categories={categories}
              onSubmit={(formData) => eventService.createEvent(formData)}
              submitLabel="Create event"
              successMessage="Event created successfully"
            />
          </Box>
        </Stack>
      </Container>
    </PageTransition>
  );
}
