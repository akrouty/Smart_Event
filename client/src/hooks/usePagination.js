import { useMemo } from "react";

export default function usePagination(pagination = {}) {
  return useMemo(() => {
    const page = Number(pagination.page) || 1;
    const totalPages = Math.max(Number(pagination.totalPages) || 1, 1);
    const hasNextPage = pagination.hasNextPage ?? page < totalPages;
    const hasPrevPage = pagination.hasPrevPage ?? page > 1;
    const start = Math.max(1, page - 2);
    const end = Math.min(totalPages, start + 4);
    const pages = Array.from({ length: end - start + 1 }, (_, index) => start + index);

    return {
      page,
      totalPages,
      pages,
      hasNextPage,
      hasPrevPage,
      nextPage: Math.min(page + 1, totalPages),
      previousPage: Math.max(page - 1, 1),
    };
  }, [pagination]);
}
