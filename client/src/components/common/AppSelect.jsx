import { Box, Button, Portal, Stack, Text } from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";

const MotionBox = motion.create(Box);

export default function AppSelect({ value, onChange, options = [], placeholder = "Select", label }) {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef(null);
  const selected = options.find((option) => option.value === value);
  const rect = buttonRef.current?.getBoundingClientRect();

  const selectOption = (optionValue) => {
    onChange?.(optionValue);
    setIsOpen(false);
  };

  return (
    <Box position="relative">
      {label && <Text fontSize="sm" fontWeight="600" mb="1.5">{label}</Text>}
      <Button
        ref={buttonRef}
        type="button"
        variant="outline"
        w="100%"
        justifyContent="space-between"
        bg="app.field"
        borderColor="app.fieldBorder"
        color={selected ? "app.text" : "app.placeholder"}
        onClick={() => setIsOpen((open) => !open)}
      >
        <Text as="span" lineClamp="1">{selected?.label || placeholder}</Text>
        <Text as="span" color="app.muted">⌄</Text>
      </Button>

      <AnimatePresence>
        {isOpen && (
          <Portal>
            <Box position="fixed" inset="0" zIndex="1290" onClick={() => setIsOpen(false)} />
            <MotionBox
              position="fixed"
              top={`${(rect?.bottom || 0) + 6}px`}
              left={`${rect?.left || 16}px`}
              w={`${rect?.width || 240}px`}
              zIndex="1300"
              bg="app.surface"
              borderWidth="1px"
              borderColor="app.border"
              borderRadius="8px"
              boxShadow="0 18px 50px rgba(0,0,0,0.24)"
              p="1.5"
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
            >
              <Stack gap="1" maxH="280px" overflowY="auto">
                {options.map((option) => {
                  const active = option.value === value;
                  return (
                    <Button
                      key={option.value}
                      type="button"
                      variant="ghost"
                      justifyContent="flex-start"
                      size="sm"
                      bg={active ? "accent.soft" : "transparent"}
                      color={active ? "app.accent" : "app.text"}
                      onClick={() => selectOption(option.value)}
                      _hover={{ bg: "accent.soft", color: "app.accent" }}
                    >
                      {option.label}
                    </Button>
                  );
                })}
              </Stack>
            </MotionBox>
          </Portal>
        )}
      </AnimatePresence>
    </Box>
  );
}
