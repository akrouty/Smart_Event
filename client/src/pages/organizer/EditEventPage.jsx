import { Box, Container, Skeleton, Stack } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import EmptyState from "../../components/common/EmptyState";
import PageHeader from "../../components/common/PageHeader";
import PageTransition from "../../components/common/PageTransition";
import EventForm from "../../components/forms/EventForm";
import { categoryService } from "../../services/category.service";
import { eventService } from "../../services/event.service";

export default function EditEventPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([eventService.getEvent(id), categoryService.getCategories()])
      .then(([eventResponse, categoryResponse]) => {
        setEvent(eventResponse.data?.event || null);
        setCategories(categoryResponse.data?.categories || []);
      })
      .catch((fetchError) => setError(fetchError.response?.data?.message || "Unable to load event"))
      .finally(() => setIsLoading(false));
  }, [id]);

  return (
    <PageTransition>
      <Container maxW="1180px" py={{ base: "8", md: "12" }}>
        <Stack gap="8">
          <PageHeader title="Edit Event" subtitle="Update event details, schedule, image, and publishing status." />
          {isLoading ? (
            <Skeleton h="520px" borderRadius="8px" />
          ) : error || !event ? (
            <EmptyState title="Event could not load" description={error || "This event is unavailable."} />
          ) : (
            <Box borderWidth="1px" borderColor="app.border" borderRadius="8px" bg="bg.subtle" p={{ base: "4", md: "6" }}>
              <EventForm
                initialValues={event}
                categories={categories}
                onSubmit={(formData) => eventService.updateEvent(id, formData)}
                submitLabel="Update event"
                successMessage="Event updated successfully"
              />
            </Box>
          )}
        </Stack>
      </Container>
    </PageTransition>
  );
}
