import { Button } from "@chakra-ui/react";
import { AnimatePresence, motion } from "framer-motion";
import { FiMoon, FiSun } from "react-icons/fi";
import { useColorMode } from "../ui/color-mode";

const MotionSpan = motion.span;

export default function ThemeToggle() {
  const { colorMode, toggleColorMode } = useColorMode();
  const isDark = colorMode === "dark";

  return (
    <Button size="sm" variant="outline" onClick={toggleColorMode} aria-label="Toggle color mode">
      <AnimatePresence mode="wait" initial={false}>
        <MotionSpan
          key={isDark ? "sun" : "moon"}
          initial={{ opacity: 0, rotate: -45, scale: 0.8 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 45, scale: 0.8 }}
          transition={{ duration: 0.16 }}
          style={{ display: "inline-flex" }}
        >
          {isDark ? <FiSun /> : <FiMoon />}
        </MotionSpan>
      </AnimatePresence>
      {isDark ? "Light" : "Dark"}
    </Button>
  );
}
