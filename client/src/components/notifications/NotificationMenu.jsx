import { Box, Button, HStack, Portal, Stack, Text } from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { toaster } from "../common/toaster";

const MotionBox = motion.create(Box);

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: (index) => ({
    opacity: 1,
    y: 0,
    transition: { delay: index * 0.035, duration: 0.2, ease: "easeOut" },
  }),
};

export default function NotificationMenu({
  isOpen,
  notifications = [],
  unreadCount = 0,
  onClose,
  onMarkAsRead,
  onMarkAllAsRead,
  anchorRect,
}) {
  const viewportWidth = typeof window === "undefined" ? 1280 : window.innerWidth;
  const dropdownRight = Math.max(viewportWidth - (anchorRect?.right || viewportWidth - 32), 16);

  const handleMarkAll = async () => {
    try {
      if (import.meta.env.DEV) {
        console.log("Mark all as read clicked");
        console.log("Unread before:", unreadCount);
      }
      await onMarkAllAsRead?.();
      if (import.meta.env.DEV) {
        console.log("Unread after:", 0);
      }
      toaster.create({ title: "All notifications marked as read", type: "success" });
    } catch (error) {
      toaster.create({ title: "Could not update notifications", type: "error" });
    }
  };

  const handleItemClick = async (item) => {
    if (!item.isRead) {
      try {
        await onMarkAsRead?.(item._id);
      } catch (error) {
        toaster.create({ title: "Could not update notifications", type: "error" });
      }
    }
    if (item.link) onClose?.();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <Portal>
          <MotionBox
            position="fixed"
            inset="0"
            w="100vw"
            h="100vh"
            bg={{ _light: "rgba(8,11,18,0.12)", _dark: "rgba(0,0,0,0.36)" }}
            backdropFilter="blur(8px)"
            zIndex="1300"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <MotionBox
            position="fixed"
            top={`${Math.max((anchorRect?.bottom || 72) + 12, 72)}px`}
            right={`${dropdownRight}px`}
            w={{ base: "320px", md: "400px" }}
            maxW="calc(100vw - 24px)"
            bg="bg.glass"
            borderWidth="1px"
            borderColor="app.border"
            borderRadius="12px"
            boxShadow="0 24px 80px rgba(0,0,0,0.28)"
            backdropFilter="blur(16px)"
            zIndex="1400"
            p="3"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={(event) => event.stopPropagation()}
          >
            <HStack justify="space-between" mb="3">
              <Box>
                <Text fontWeight="900">Notifications</Text>
                <Text color="app.muted" fontSize="xs">{unreadCount} unread</Text>
              </Box>
              <Button size="xs" variant="ghost" onClick={handleMarkAll} disabled={unreadCount === 0}>
                Mark all as read
              </Button>
            </HStack>

            <Stack gap="2" maxH="380px" overflowY="auto">
              {notifications.length === 0 ? (
                <Box p="4" borderWidth="1px" borderColor="app.border" borderRadius="8px" bg="app.surface">
                  <Text fontWeight="800">No notifications yet</Text>
                  <Text color="app.muted" fontSize="sm" mt="1">
                    Updates about bookings and events will appear here.
                  </Text>
                </Box>
              ) : (
                notifications.map((item, index) => (
                  <MotionBox
                    key={item._id}
                    custom={index}
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    as={item.link ? Link : "div"}
                    to={item.link || undefined}
                    p="3"
                    borderRadius="8px"
                    bg={item.isRead ? "transparent" : "accent.soft"}
                    borderWidth="1px"
                    borderColor={item.isRead ? "app.border" : "app.accent"}
                    boxShadow={item.isRead ? "none" : "0 10px 24px rgba(15,159,122,0.12)"}
                    cursor="pointer"
                    _hover={{ bg: "bg.hover" }}
                    onClick={() => handleItemClick(item)}
                  >
                    <Text fontWeight="800" fontSize="sm">{item.title}</Text>
                    <Text color="app.muted" fontSize="sm" mt="1">{item.message}</Text>
                  </MotionBox>
                ))
              )}
            </Stack>
          </MotionBox>
        </Portal>
      )}
    </AnimatePresence>
  );
}
