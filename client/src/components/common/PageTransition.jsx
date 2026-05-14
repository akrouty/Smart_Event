import { Box } from "@chakra-ui/react";
import { motion } from "framer-motion";

export default function PageTransition({ children }) {
  return (
    <Box
      as={motion.div}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 14 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
    >
      {children}
    </Box>
  );
}
