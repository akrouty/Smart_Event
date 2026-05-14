import { Button } from "@chakra-ui/react";
import { NavLink } from "react-router-dom";

export default function NavButton({ to, children, end = true }) {
  return (
    <NavLink to={to} end={end} style={{ textDecoration: "none" }}>
      {({ isActive }) => (
        <Button
          as="span"
          size="sm"
          variant={isActive ? "solid" : "ghost"}
          bg={isActive ? "app.accent" : "transparent"}
          borderWidth="1px"
          borderColor={isActive ? "app.accent" : "transparent"}
          color={isActive ? "accent.onPrimary" : "app.muted"}
          boxShadow={isActive ? "0 10px 24px rgba(15,159,122,0.22)" : "none"}
          _hover={{
            bg: isActive ? "accent.primaryHover" : "accent.soft",
            borderColor: isActive ? "accent.primaryHover" : "app.accent",
            color: isActive ? "accent.onPrimary" : "app.accent",
          }}
        >
          {children}
        </Button>
      )}
    </NavLink>
  );
}
