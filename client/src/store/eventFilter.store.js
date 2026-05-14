import { create } from "zustand";

const defaultFilters = {
  search: "",
  category: "",
  city: "",
  minPrice: "",
  maxPrice: "",
  startDate: "",
  endDate: "",
  sort: "date_asc",
  page: 1,
  limit: 9,
};

export const useEventFilterStore = create((set) => ({
  ...defaultFilters,
  setFilter: (key, value) => set({ [key]: value, page: key === "page" ? value : 1 }),
  setFilters: (filters) => set({ ...filters, page: filters.page ?? 1 }),
  resetFilters: () => set(defaultFilters),
  setPage: (page) => set({ page }),
}));

export { defaultFilters };
