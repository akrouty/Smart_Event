import { Button, HStack, Text } from "@chakra-ui/react";
import usePagination from "../../hooks/usePagination";

export default function Pagination({ pagination, onPageChange }) {
  const { page, totalPages, pages, hasNextPage, hasPrevPage, nextPage, previousPage } = usePagination(pagination);

  if (totalPages <= 1) return null;

  return (
    <HStack justify="center" gap="2" mt="8" flexWrap="wrap">
      <Button size="sm" variant="outline" disabled={!hasPrevPage} onClick={() => onPageChange(previousPage)}>
        Previous
      </Button>
      {pages.map((pageNumber) => (
        <Button
          key={pageNumber}
          size="sm"
          variant={pageNumber === page ? "solid" : "ghost"}
          onClick={() => onPageChange(pageNumber)}
        >
          {pageNumber}
        </Button>
      ))}
      <Button size="sm" variant="outline" disabled={!hasNextPage} onClick={() => onPageChange(nextPage)}>
        Next
      </Button>
      <Text color="app.muted" fontSize="sm" minW="70px" textAlign="center">
        {page}/{totalPages}
      </Text>
    </HStack>
  );
}
