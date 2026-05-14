export const darkFieldProps = {
  bg: "app.field",
  color: "app.text",
  borderColor: "app.fieldBorder",
  caretColor: "app.accent",
  _placeholder: {
    color: "app.placeholder",
    opacity: 1,
  },
  _hover: {
    borderColor: "app.fieldFocus",
  },
  _focusVisible: {
    borderColor: "app.fieldFocus",
    boxShadow: "0 0 0 1px var(--chakra-colors-app-fieldFocus)",
    outline: "none",
  },
  css: {
    "&:-webkit-autofill": {
      WebkitTextFillColor: "var(--chakra-colors-app-text)",
      caretColor: "var(--chakra-colors-app-accent)",
      boxShadow: "0 0 0 1000px var(--chakra-colors-app-field) inset",
      transition: "background-color 9999s ease-in-out 0s",
    },
  },
};

export const darkSelectProps = {
  ...darkFieldProps,
  css: {
    ...darkFieldProps.css,
    "& option": {
      background: "var(--chakra-colors-app-surface)",
      color: "var(--chakra-colors-app-text)",
    },
  },
};
