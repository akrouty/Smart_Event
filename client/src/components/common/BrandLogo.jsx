import { Box, Text } from "@chakra-ui/react";
import { Link } from "react-router-dom";

const sizes = {
  sm: "lg",
  md: "2xl",
  lg: "4xl",
};

export default function BrandLogo({ size = "md", clickable = true }) {
  const fontSize = sizes[size] || sizes.md;

  const content = (
    <Text fontSize={fontSize} fontWeight="900" whiteSpace="nowrap" letterSpacing="0">
      <Text as="span" color="app.text">Smart</Text>
      <Text as="span" color="app.accent">Event</Text>
    </Text>
  );

  if (!clickable) return content;

  return (
    <Box as={Link} to="/" _hover={{ textDecoration: "none" }}>
      {content}
    </Box>
  );
}
