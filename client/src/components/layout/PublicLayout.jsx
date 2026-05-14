import { Box, Button, Container, Flex, HStack, IconButton, Stack } from "@chakra-ui/react";
import { useState } from "react";
import { FiMenu, FiX } from "react-icons/fi";
import { Outlet, useNavigate } from "react-router-dom";
import BrandLogo from "../common/BrandLogo";
import NavButton from "../common/NavButton";
import { toaster } from "../common/toaster";
import ThemeToggle from "../common/ThemeToggle";
import UserIdentity from "../common/UserIdentity";
import { useAuthStore } from "../../store/auth.store";
import EmailVerificationNotice from "../auth/EmailVerificationNotice";
import NotificationBell from "../notifications/NotificationBell";
import { useNotificationStore } from "../../store/notification.store";

export default function PublicLayout() {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuthStore();
  const disconnectNotifications = useNotificationStore((state) => state.disconnect);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const dashboardPath = user?.role ? `/${user.role}/dashboard` : "/user/dashboard";
  const roleLinks = {
    user: [
      { label: "Dashboard", to: dashboardPath },
      { label: "Browse Events", to: "/events", end: false },
      { label: "My Bookings", to: "/user/bookings" },
      { label: "My Tickets", to: "/user/tickets" },
      { label: "Favorites", to: "/user/favorites" },
    ],
    organizer: [
      { label: "Dashboard", to: dashboardPath },
      { label: "My Events", to: "/organizer/events" },
      { label: "Create Event", to: "/organizer/events/create" },
      { label: "Public Events", to: "/events", end: false },
    ],
    admin: [
      { label: "Dashboard", to: dashboardPath },
      { label: "Events", to: "/admin/events" },
      { label: "Bookings", to: "/admin/bookings" },
      { label: "Public Events", to: "/events", end: false },
    ],
  };

  const handleLogout = () => {
    logout();
    disconnectNotifications();
    toaster.create({ title: "Logged out successfully", type: "success" });
    navigate("/login", { replace: true });
  };

  return (
    <Box minH="100vh" bg="app.bg" color="app.text">
      <Box position="sticky" top="0" zIndex="1200" borderBottomWidth="1px" borderColor="app.border" bg="bg.glass" backdropFilter="blur(14px)">
        <Container maxW="1280px" px={{ base: 4, md: 8 }} py="3">
          <Flex align="center" justify="space-between" gap="4" minH="64px">
            <BrandLogo size="md" />
            <HStack display={{ base: "none", lg: "flex" }} gap="2" justify="center">
              {isAuthenticated ? (
                <>
                  {(roleLinks[user?.role] || roleLinks.user).map((link) => (
                    <NavButton key={link.to} to={link.to} end={link.end ?? true}>
                      {link.label}
                    </NavButton>
                  ))}
                </>
              ) : (
                <>
                  <NavButton to="/events" end={false}>
                    Events
                  </NavButton>
                  <NavButton to="/login">
                    Login
                  </NavButton>
                  <NavButton to="/register">
                    Register
                  </NavButton>
                </>
              )}
            </HStack>
            <HStack gap="2" justify="flex-end">
              {isAuthenticated && (
                <Box display={{ base: "none", md: "block" }}>
                  <UserIdentity user={user} />
                </Box>
              )}
              {isAuthenticated && <NotificationBell />}
              {isAuthenticated && (
                <Button onClick={handleLogout} size="sm">
                  Logout
                </Button>
              )}
              <ThemeToggle />
              <IconButton
                display={{ base: "inline-flex", lg: "none" }}
                aria-label="Toggle navigation"
                variant="outline"
                size="sm"
                onClick={() => setIsMenuOpen((value) => !value)}
              >
                {isMenuOpen ? <FiX /> : <FiMenu />}
              </IconButton>
            </HStack>
          </Flex>
          {isMenuOpen && (
            <Stack display={{ base: "flex", lg: "none" }} gap="2" pt="3" pb="2">
              {isAuthenticated && (
                <Box display={{ base: "block", md: "none" }} pb="2">
                  <UserIdentity user={user} />
                </Box>
              )}
              {(isAuthenticated ? roleLinks[user?.role] || roleLinks.user : [{ label: "Events", to: "/events", end: false }, { label: "Login", to: "/login" }, { label: "Register", to: "/register" }]).map((link) => (
                <NavButton key={link.to} to={link.to} end={link.end ?? true}>
                  {link.label}
                </NavButton>
              ))}
            </Stack>
          )}
        </Container>
      </Box>
      <EmailVerificationNotice />
      <Outlet />
    </Box>
  );
}
