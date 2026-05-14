import { Button, Dialog, HStack, Portal, Text } from "@chakra-ui/react";

export default function ConfirmModal({
  isOpen,
  title = "Confirm action",
  description = "This action cannot be undone.",
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  isLoading = false,
  onClose,
  onConfirm,
}) {
  return (
    <Dialog.Root open={isOpen} onOpenChange={(details) => !details.open && onClose?.()}>
      <Portal>
        <Dialog.Backdrop bg="rgba(0,0,0,0.72)" />
        <Dialog.Positioner>
          <Dialog.Content bg="app.panel" borderColor="app.border" borderWidth="1px" color="app.text">
            <Dialog.Header>
              <Dialog.Title>{title}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <Text color="app.muted">{description}</Text>
            </Dialog.Body>
            <Dialog.Footer>
              <HStack justify="flex-end" w="100%">
                <Button variant="ghost" onClick={onClose}>
                  {cancelLabel}
                </Button>
                <Button bg="red.400" color="white" loading={isLoading} onClick={onConfirm}>
                  {confirmLabel}
                </Button>
              </HStack>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
