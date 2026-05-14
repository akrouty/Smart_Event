import {
  Box,
  Button,
  Dialog,
  Field,
  HStack,
  Input,
  Portal,
  Stack,
  Text,
} from "@chakra-ui/react";
import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { bookingService } from "../../services/booking.service";
import { useAuthStore } from "../../store/auth.store";
import formatPrice from "../../utils/formatPrice";
import { darkFieldProps } from "../common/formStyles";
import { toaster } from "../common/toaster";
import BookingSummary from "./BookingSummary";

const MotionBox = motion.create(Box);

export default function BookingModal({ isOpen, event, onClose, onBooked }) {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availableTickets = Math.max(Number(event?.capacity || 0) - Number(event?.bookedTickets || 0), 0);
  const isSoldOut = availableTickets <= 0;
  const totalPrice = useMemo(() => Number(event?.price || 0) * Number(quantity || 1), [event?.price, quantity]);

  const handleQuantityChange = (changeEvent) => {
    const nextValue = Number(changeEvent.target.value);
    setQuantity(nextValue);
    setError("");
  };

  const handleConfirm = async () => {
    if (!isAuthenticated) {
      onClose?.();
      navigate("/login");
      return;
    }

    if (user?.provider !== "google" && user?.isEmailVerified === false) {
      toaster.create({ title: "Please verify your email before booking tickets", type: "warning" });
      return;
    }

    if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1) {
      setError("Choose at least 1 ticket");
      return;
    }

    if (Number(quantity) > availableTickets) {
      setError("Quantity exceeds available tickets");
      return;
    }

    setIsSubmitting(true);
    try {
      await bookingService.createBooking({ event: event._id, quantity: Number(quantity) });
      toaster.create({ title: "Booking confirmed successfully", type: "success" });
      onBooked?.();
      onClose?.();
      navigate("/user/tickets");
    } catch (bookingError) {
      toaster.create({ title: bookingError.response?.data?.message || "Unable to create booking", type: "error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(details) => !details.open && onClose?.()}>
      <Portal>
        <Dialog.Backdrop bg="rgba(0,0,0,0.72)" />
        <Dialog.Positioner>
          <Dialog.Content bg="app.panel" borderColor="app.border" borderWidth="1px" color="app.text">
            <MotionBox initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
              <Dialog.Header>
                <Dialog.Title>Reserve tickets</Dialog.Title>
              </Dialog.Header>
              <Dialog.Body>
                <Stack gap="5">
                  <Box>
                    <Text fontSize="xl" fontWeight="900">{event?.title || "Event"}</Text>
                    <Text color="app.muted" mt="1">
                      {formatPrice(event?.price)} per ticket - {availableTickets} available
                    </Text>
                  </Box>

                  <Field.Root invalid={Boolean(error)}>
                    <Field.Label>Quantity</Field.Label>
                    <Input
                      type="number"
                      min="1"
                      max={availableTickets}
                      value={quantity}
                      onChange={handleQuantityChange}
                      disabled={isSoldOut}
                      {...darkFieldProps}
                    />
                    <Field.ErrorText>{error}</Field.ErrorText>
                  </Field.Root>

                  <BookingSummary event={event} quantity={quantity} totalPrice={totalPrice} />

                  {isSoldOut && <Text color="red.300" fontSize="sm">This event is sold out.</Text>}
                </Stack>
              </Dialog.Body>
              <Dialog.Footer>
                <HStack justify="flex-end" w="100%">
                  <Button variant="ghost" onClick={onClose}>Cancel</Button>
                  <Button onClick={handleConfirm} loading={isSubmitting} disabled={isSoldOut}>
                    Confirm booking
                  </Button>
                </HStack>
              </Dialog.Footer>
            </MotionBox>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
