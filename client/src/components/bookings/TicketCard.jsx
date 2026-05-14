import { Box, Button, HStack, Stack, Text } from "@chakra-ui/react";
import { motion } from "framer-motion";
import jsPDF from "jspdf";
import { QRCodeCanvas } from "qrcode.react";
import { useRef, useState } from "react";
import { FiCalendar, FiDownload, FiMapPin } from "react-icons/fi";
import { toaster } from "../common/toaster";
import BookingStatusBadge from "./BookingStatusBadge";

const MotionBox = motion.create(Box);

const formatDate = (value) => {
  if (!value) return "Date TBA";
  return new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
};

export default function TicketCard({ booking }) {
  const snapshot = booking?.eventSnapshot || {};
  const location = snapshot.location || {};
  const qrValue = booking?.qrCodeData || booking?.ticketCode || "ticket-pending";
  const qrRef = useRef(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const locationText = [location.venue, location.city, location.country].filter(Boolean).join(", ") || "Location TBA";

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const doc = new jsPDF({ unit: "pt", format: "a4" });
      const pageWidth = doc.internal.pageSize.getWidth();
      const qrCanvas = qrRef.current?.querySelector("canvas");
      const qrImage = qrCanvas?.toDataURL("image/png");

      doc.setFillColor(8, 11, 18);
      doc.roundedRect(40, 40, pageWidth - 80, 500, 18, 18, "F");
      doc.setTextColor(53, 208, 167);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.text("SmartEvent", 70, 88);
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(28);
      doc.text(snapshot.title || "Untitled event", 70, 140, { maxWidth: pageWidth - 260 });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(12);
      doc.setTextColor(210, 218, 230);
      const lines = [
        `Date: ${formatDate(snapshot.date)} ${snapshot.startTime || ""}`,
        `Location: ${locationText}`,
        `Ticket code: ${booking?.ticketCode || "Pending"}`,
        `Quantity: ${booking?.quantity || 0}`,
        `Status: ${(booking?.status || "").replace(/_/g, " ")}`,
        `Attendee: ${booking?.attendee?.name || booking?.user?.name || "Guest"}`,
        `Email: ${booking?.attendee?.email || booking?.user?.email || "Not provided"}`,
      ];
      lines.forEach((line, index) => doc.text(line, 70, 200 + index * 28));

      if (qrImage) {
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(pageWidth - 210, 190, 140, 140, 8, 8, "F");
        doc.addImage(qrImage, "PNG", pageWidth - 200, 200, 120, 120);
      }

      doc.setTextColor(120, 132, 150);
      doc.setFontSize(10);
      doc.text("Present this ticket at event entry.", 70, 500);
      doc.save(`SmartEvent-Ticket-${booking?.ticketCode || "ticket"}.pdf`);
      toaster.create({ title: "Ticket downloaded", type: "success" });
    } catch (error) {
      toaster.create({ title: "Unable to download ticket", type: "error" });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <MotionBox
      borderWidth="1px"
      borderColor="app.border"
      borderRadius="8px"
      bg="app.surface"
      overflow="hidden"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3, scale: 1.01 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      <Box h="8px" bg="linear-gradient(90deg, #35d0a7, #f2b84b)" />
      <Stack gap="5" p="5">
        <HStack justify="space-between" align="start" gap="3">
          <Box>
            <Text color="app.accent" fontSize="sm" fontWeight="800">SmartEvent Ticket</Text>
            <Text fontSize="2xl" fontWeight="900" lineHeight="1.15" mt="1">{snapshot.title || "Untitled event"}</Text>
          </Box>
          <BookingStatusBadge status={booking?.status} />
        </HStack>

        <HStack color="app.muted" gap="4" flexWrap="wrap" fontSize="sm">
          <HStack><FiCalendar /><Text>{formatDate(snapshot.date)} {snapshot.startTime || ""}</Text></HStack>
          <HStack><FiMapPin /><Text>{locationText}</Text></HStack>
        </HStack>

        <HStack justify="space-between" align={{ base: "stretch", md: "end" }} flexDirection={{ base: "column", md: "row" }} gap="5">
          <Stack gap="3">
            <Box>
              <Text color="app.muted" fontSize="xs">Ticket code</Text>
              <Text fontSize="lg" fontWeight="900" letterSpacing="0.04em">{booking?.ticketCode || "Pending"}</Text>
            </Box>
            <HStack gap="6">
              <Box>
                <Text color="app.muted" fontSize="xs">Quantity</Text>
                <Text fontWeight="800">{booking?.quantity || 0}</Text>
              </Box>
              <Box>
                <Text color="app.muted" fontSize="xs">Status</Text>
                <Text fontWeight="800" textTransform="capitalize">{(booking?.status || "").replace(/_/g, " ")}</Text>
              </Box>
            </HStack>
            <Button size="sm" variant="outline" alignSelf="start" onClick={handleDownload} loading={isDownloading}>
              <FiDownload />
              Download ticket
            </Button>
          </Stack>

          <Box ref={qrRef} bg="white" p="3" borderRadius="8px" alignSelf={{ base: "center", md: "end" }}>
            <QRCodeCanvas value={qrValue} size={148} bgColor="#ffffff" fgColor="#080b12" includeMargin />
          </Box>
        </HStack>
      </Stack>
    </MotionBox>
  );
}
