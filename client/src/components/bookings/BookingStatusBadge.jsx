import { Badge } from "@chakra-ui/react";

const statusStyles = {
  confirmed: { bg: "green.subtle", color: "green.fg" },
  cancelled: { bg: "red.subtle", color: "red.fg" },
  checked_in: { bg: "purple.subtle", color: "purple.fg" },
};

export default function BookingStatusBadge({ status = "confirmed" }) {
  const styles = statusStyles[status] || statusStyles.confirmed;

  return (
    <Badge {...styles} borderRadius="999px" px="2.5" py="1" textTransform="capitalize">
      {status.replace(/_/g, " ")}
    </Badge>
  );
}
