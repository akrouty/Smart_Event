import {
  createSystem,
  defaultConfig,
  defineConfig,
  defineRecipe,
  defineSlotRecipe,
} from "@chakra-ui/react";

const config = defineConfig({
  globalCss: {
    "html, body, #root": {
      minHeight: "100%",
      bg: "app.bg",
      color: "app.text",
      colorScheme: "light dark",
    },
    body: {
      fontFamily:
        "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
    },
    "body, body *:where(:not(svg, path, canvas))": {
      transitionProperty: "background-color, color, border-color, box-shadow",
      transitionDuration: "200ms",
      transitionTimingFunction: "ease",
    },
    "input, textarea, select": {
      bg: "app.field",
      color: "app.text",
      borderColor: "app.fieldBorder",
      caretColor: "app.accent",
    },
    "label, .chakra-field__label": {
      color: "app.text",
    },
    "input::placeholder, textarea::placeholder": {
      color: "app.placeholder",
      opacity: 1,
    },
    "input:-webkit-autofill, textarea:-webkit-autofill, select:-webkit-autofill": {
      WebkitTextFillColor: "var(--chakra-colors-app-text)",
      caretColor: "var(--chakra-colors-app-accent)",
      transition: "background-color 9999s ease-in-out 0s",
      boxShadow: "0 0 0 1000px var(--chakra-colors-app-field) inset",
      borderColor: "var(--chakra-colors-app-fieldBorder)",
    },
  },
  theme: {
    tokens: {
      colors: {
        graphite: {
          50: { value: "#f7f8fb" },
          100: { value: "#e7eaf0" },
          200: { value: "#c8ced9" },
          300: { value: "#9ca6b8" },
          400: { value: "#737f94" },
          500: { value: "#596477" },
          600: { value: "#3d4658" },
          700: { value: "#252d3d" },
          800: { value: "#151b28" },
          900: { value: "#080b12" },
        },
        mint: {
          400: { value: "#35d0a7" },
          500: { value: "#1fb98f" },
        },
        amber: {
          400: { value: "#f2b84b" },
        },
      },
    },
    semanticTokens: {
      colors: {
        "bg.canvas": { value: { _light: "#f6f8fb", _dark: "#080b12" } },
        "bg.surface": { value: { _light: "#ffffff", _dark: "#111722" } },
        "bg.panel": { value: { _light: "#eef2f7", _dark: "#151d2b" } },
        "bg.glass": { value: { _light: "rgba(255,255,255,0.78)", _dark: "rgba(17,23,34,0.72)" } },
        "bg.subtle": { value: { _light: "rgba(15,23,42,0.04)", _dark: "rgba(255,255,255,0.05)" } },
        "bg.hover": { value: { _light: "rgba(15,23,42,0.06)", _dark: "rgba(255,255,255,0.07)" } },
        "border.default": { value: { _light: "rgba(15,23,42,0.12)", _dark: "rgba(255,255,255,0.10)" } },
        "border.field": { value: { _light: "rgba(15,23,42,0.18)", _dark: "rgba(255,255,255,0.20)" } },
        "text.primary": { value: { _light: "#111827", _dark: "#f7f8fb" } },
        "text.muted": { value: { _light: "#5b6472", _dark: "#aab3c2" } },
        "text.placeholder": { value: { _light: "#7b8493", _dark: "#9ca6b8" } },
        "accent.primary": { value: { _light: "#0f9f7a", _dark: "#35d0a7" } },
        "accent.primaryHover": { value: { _light: "#0d8769", _dark: "#1fb98f" } },
        "accent.soft": { value: { _light: "rgba(15,159,122,0.10)", _dark: "rgba(53,208,167,0.12)" } },
        "accent.onPrimary": { value: { _light: "#ffffff", _dark: "#06100d" } },
        "accent.warning": { value: { _light: "#b7791f", _dark: "#f2b84b" } },
        "chart.axis": { value: { _light: "#5b6472", _dark: "#aab3c2" } },
        "chart.tooltipBg": { value: { _light: "#ffffff", _dark: "#111722" } },
        "chart.tooltipText": { value: { _light: "#111827", _dark: "#f7f8fb" } },
        "app.bg": { value: "{colors.bg.canvas}" },
        "app.surface": { value: "{colors.bg.surface}" },
        "app.panel": { value: "{colors.bg.panel}" },
        "app.border": { value: "{colors.border.default}" },
        "app.field": { value: "{colors.bg.subtle}" },
        "app.fieldBorder": { value: "{colors.border.field}" },
        "app.fieldFocus": { value: "{colors.accent.primary}" },
        "app.placeholder": { value: "{colors.text.placeholder}" },
        "app.text": { value: "{colors.text.primary}" },
        "app.muted": { value: "{colors.text.muted}" },
        "app.accent": { value: "{colors.accent.primary}" },
        "app.warning": { value: "{colors.accent.warning}" },
      },
    },
    recipes: {
      button: defineRecipe({
        base: {
          borderRadius: "8px",
          fontWeight: "700",
          letterSpacing: "0",
        },
        variants: {
          variant: {
            solid: {
              bg: "app.accent",
              color: "#06100d",
              _hover: { bg: "accent.primaryHover" },
            },
            outline: {
              borderColor: "app.border",
              color: "app.text",
              _hover: { bg: "bg.hover" },
            },
            ghost: {
              color: "app.muted",
              _hover: { color: "app.text", bg: "bg.hover" },
            },
          },
        },
      }),
      input: defineRecipe({
        base: {
          bg: "app.field",
          color: "app.text",
          borderColor: "app.fieldBorder",
          caretColor: "app.accent",
          _placeholder: {
            color: "app.placeholder",
            opacity: 1,
          },
          _focusVisible: {
            borderColor: "app.fieldFocus",
            boxShadow: "0 0 0 1px var(--chakra-colors-app-fieldFocus)",
          },
          _autofill: {
            WebkitTextFillColor: "var(--chakra-colors-app-text)",
            caretColor: "var(--chakra-colors-app-accent)",
            boxShadow: "0 0 0 1000px var(--chakra-colors-app-field) inset",
            borderColor: "app.fieldBorder",
          },
        },
        variants: {
          variant: {
            outline: {
              bg: "app.field",
              borderColor: "app.fieldBorder",
              _hover: {
                borderColor: "app.fieldFocus",
              },
            },
          },
        },
      }),
      textarea: defineRecipe({
        base: {
          bg: "app.field",
          color: "app.text",
          borderColor: "app.fieldBorder",
          caretColor: "app.accent",
          _placeholder: {
            color: "app.placeholder",
            opacity: 1,
          },
          _focusVisible: {
            borderColor: "app.fieldFocus",
            boxShadow: "0 0 0 1px var(--chakra-colors-app-fieldFocus)",
          },
          _autofill: {
            WebkitTextFillColor: "var(--chakra-colors-app-text)",
            caretColor: "var(--chakra-colors-app-accent)",
            boxShadow: "0 0 0 1000px var(--chakra-colors-app-field) inset",
            borderColor: "app.fieldBorder",
          },
        },
        variants: {
          variant: {
            outline: {
              bg: "app.field",
              borderColor: "app.fieldBorder",
              _hover: {
                borderColor: "app.fieldFocus",
              },
            },
          },
        },
      }),
    },
    slotRecipes: {
      card: defineSlotRecipe({
        slots: ["root", "header", "body", "footer", "title", "description"],
        base: {
          root: {
            bg: "app.surface",
            color: "app.text",
            borderColor: "app.border",
            borderWidth: "1px",
            borderRadius: "8px",
            boxShadow: "0 18px 50px rgba(0,0,0,0.24)",
          },
          title: {
            color: "app.text",
          },
          description: {
            color: "app.muted",
          },
        },
        variants: {
          variant: {
            outline: {
              root: {
                bg: "app.surface",
                color: "app.text",
                borderColor: "app.border",
              },
            },
            elevated: {
              root: {
                bg: "app.surface",
                color: "app.text",
              },
            },
            subtle: {
              root: {
                bg: "app.panel",
                color: "app.text",
              },
            },
          },
        },
      }),
      nativeSelect: defineSlotRecipe({
        slots: ["root", "field", "indicator"],
        base: {
          field: {
            bg: "app.field",
            color: "app.text",
            borderColor: "app.fieldBorder",
            caretColor: "app.accent",
            _focusVisible: {
              borderColor: "app.fieldFocus",
              boxShadow: "0 0 0 1px var(--chakra-colors-app-fieldFocus)",
            },
            "& > option": {
              bg: "app.surface",
              color: "app.text",
            },
          },
          indicator: {
            color: "app.placeholder",
          },
        },
      }),
    },
  },
});

const system = createSystem(defaultConfig, config);

export default system;
