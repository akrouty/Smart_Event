import { ThemeProvider, useTheme } from "next-themes";

export function ColorModeProvider({ children }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" storageKey="smart-event-color-mode" disableTransitionOnChange>
      {children}
    </ThemeProvider>
  );
}

export function useColorMode() {
  const { resolvedTheme, setTheme } = useTheme();
  const colorMode = resolvedTheme === "light" ? "light" : "dark";

  return {
    colorMode,
    setColorMode: setTheme,
    toggleColorMode: () => setTheme(colorMode === "dark" ? "light" : "dark"),
  };
}

export function useColorModeValue(lightValue, darkValue) {
  const { colorMode } = useColorMode();
  return colorMode === "dark" ? darkValue : lightValue;
}
