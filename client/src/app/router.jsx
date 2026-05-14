import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { GuestRoute, ProtectedRoute, RoleRoute } from "./guards.jsx";
import PublicLayout from "../components/layout/PublicLayout";
import DashboardLayout from "../components/layout/DashboardLayout";
import HomePage from "../pages/public/HomePage";
import EventsPage from "../pages/public/EventsPage";
import EventDetailsPage from "../pages/public/EventDetailsPage";
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import GoogleCallbackPage from "../pages/auth/GoogleCallbackPage";
import VerifyEmailPage from "../pages/auth/VerifyEmailPage";
import UserDashboard from "../pages/user/UserDashboard";
import MyBookingsPage from "../pages/user/MyBookingsPage";
import MyTicketsPage from "../pages/user/MyTicketsPage";
import FavoritesPage from "../pages/user/FavoritesPage";
import OrganizerDashboard from "../pages/organizer/OrganizerDashboard";
import OrganizerEventsPage from "../pages/organizer/OrganizerEventsPage";
import CreateEventPage from "../pages/organizer/CreateEventPage";
import EditEventPage from "../pages/organizer/EditEventPage";
import EventBookingsPage from "../pages/organizer/EventBookingsPage";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminEventsPage from "../pages/admin/AdminEventsPage";
import AdminBookingsPage from "../pages/admin/AdminBookingsPage";
import { useAuthStore } from "../store/auth.store";

export default function AppRouter() {
  const loadCurrentUser = useAuthStore((state) => state.loadCurrentUser);

  useEffect(() => {
    loadCurrentUser().catch(() => {});
  }, [loadCurrentUser]);

  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="events/:idOrSlug" element={<EventDetailsPage />} />
        <Route path="verify-email" element={<VerifyEmailPage />} />
        <Route path="auth/google/callback" element={<GoogleCallbackPage />} />
        <Route element={<GuestRoute />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/user/bookings" element={<MyBookingsPage />} />
          <Route path="/user/tickets" element={<MyTicketsPage />} />
          <Route path="/user/favorites" element={<FavoritesPage />} />
          <Route element={<RoleRoute roles={["user"]} />}>
            <Route path="/user/dashboard" element={<UserDashboard />} />
          </Route>
          <Route element={<RoleRoute roles={["organizer", "admin"]} />}>
            <Route path="/organizer/dashboard" element={<OrganizerDashboard />} />
            <Route path="/organizer/events" element={<OrganizerEventsPage />} />
            <Route path="/organizer/events/create" element={<CreateEventPage />} />
            <Route path="/organizer/events/:id/edit" element={<EditEventPage />} />
            <Route path="/organizer/events/:eventId/bookings" element={<EventBookingsPage />} />
          </Route>
          <Route element={<RoleRoute roles={["admin"]} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/events" element={<AdminEventsPage />} />
            <Route path="/admin/bookings" element={<AdminBookingsPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
