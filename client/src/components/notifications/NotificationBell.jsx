import { Badge, Box, IconButton } from "@chakra-ui/react";
import { useEffect, useRef, useState } from "react";
import { FiBell } from "react-icons/fi";
import { useNotificationStore } from "../../store/notification.store";
import NotificationMenu from "./NotificationMenu";

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const bellRef = useRef(null);
  const { notifications, unreadCount, loadNotifications, markAsRead, markAllAsRead, connect } = useNotificationStore();

  useEffect(() => {
    loadNotifications();
    connect();
  }, [connect, loadNotifications]);

  const toggleMenu = () => {
    setIsOpen((value) => !value);
  };

  return (
    <Box ref={bellRef} position="relative">
      <IconButton aria-label="Notifications" variant="outline" size="sm" onClick={toggleMenu}>
        <FiBell />
      </IconButton>
      {unreadCount > 0 && (
        <Badge position="absolute" top="-2" right="-2" bg="app.accent" color="accent.onPrimary" borderRadius="999px">
          {unreadCount}
        </Badge>
      )}
      <NotificationMenu
        isOpen={isOpen}
        notifications={notifications}
        unreadCount={unreadCount}
        onClose={() => setIsOpen(false)}
        onMarkAsRead={markAsRead}
        onMarkAllAsRead={markAllAsRead}
        anchorRect={bellRef.current?.getBoundingClientRect()}
      />
    </Box>
  );
}
