import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: (user, token) =>
        set({
          user,
          token,
          isAuthenticated: true,
        }),
      logout: () =>
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: "auth-storage",
    }
  )
);

export const useSidebarStore = create((set) => ({
  collapsed: false,
  toggle: () => set((state) => ({ collapsed: !state.collapsed })),
  open: () => set({ collapsed: false }),
  close: () => set({ collapsed: true }),
}));

export const useTableStore = create((set) => ({
  filters: {},
  setFilter: (table, key, value) =>
    set((state) => ({
      filters: {
        ...state.filters,
        [table]: {
          ...state.filters[table],
          [key]: value,
        },
      },
    })),
  resetFilters: (table) =>
    set((state) => ({
      filters: {
        ...state.filters,
        [table]: {},
      },
    })),
}));
