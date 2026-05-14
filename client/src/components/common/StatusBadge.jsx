import { Badge } from "@chakra-ui/react";

const statusStyles = {
  draft: { bg: "bg.panel", color: "app.text" },
  published: { bg: "green.subtle", color: "green.fg" },
  cancelled: { bg: "red.subtle", color: "red.fg" },
  completed: { bg: "blue.subtle", color: "blue.fg" },
  pending_approval: { bg: "orange.subtle", color: "orange.fg" },
  rejected: { bg: "red.subtle", color: "red.fg" },
};

const label = (status = "draft") => status.replace(/_/g, " ");

export default function StatusBadge({ status = "draft" }) {
  const styles = statusStyles[status] || statusStyles.draft;

  return (
    <Badge {...styles} borderRadius="999px" px="2.5" py="1" textTransform="capitalize">
      {label(status)}
    </Badge>
  );
}
