import { ChakraProvider } from "@chakra-ui/react";
import { BrowserRouter } from "react-router-dom";
import system from "../theme";
import { ColorModeProvider } from "../components/ui/color-mode";
import { Toaster } from "../components/ui/toaster";

export function AppProviders({ children }) {
  return (
    <ChakraProvider value={system}>
      <ColorModeProvider>
        <Toaster />
        <BrowserRouter>{children}</BrowserRouter>
      </ColorModeProvider>
    </ChakraProvider>
  );
}
