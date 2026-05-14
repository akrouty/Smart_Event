import { Center, Spinner } from "@chakra-ui/react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthStore } from "../store/auth.store";

const roleDashboardPath = (role) => `/${role || "user"}/dashboard`;

function LoadingScreen() {
  return (
    <Center minH="55vh">
      <Spinner color="app.accent" size="lg" />
    </Center>
  );
}

export function ProtectedRoute() {
  const location = useLocation();
  const { isAuthenticated, isHydrating } = useAuthStore();

  if (isHydrating) return <LoadingScreen />;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

export function RoleRoute({ roles }) {
  const { isAuthenticated, user, isHydrating } = useAuthStore();

  if (isHydrating) return <LoadingScreen />;

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!user || !roles.includes(user.role)) {
    return <Navigate to={roleDashboardPath(user?.role)} replace />;
  }

  return <Outlet />;
}

export function GuestRoute() {
  const { isAuthenticated, user, isHydrating } = useAuthStore();

  if (isHydrating) return <LoadingScreen />;

  if (isAuthenticated) {
    return <Navigate to={roleDashboardPath(user?.role)} replace />;
  }

  return <Outlet />;
}
