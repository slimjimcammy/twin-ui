import { createContext, useContext } from "react";

type Tokens<K extends string> = Record<K, string>;

export type Theme = {
  text: {
    font: Tokens<"default" | "header">;
    size: Tokens<"h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "caption">;
    weight: Tokens<"thin" | "light" | "default" | "bold">;
  };
  color: {
    text: Tokens<"default" | "dimmed" | "dark">;
    background: Tokens<"dark" | "dimmed" | "light" | "success" | "error">;
  };
  border: Tokens<"dimmed" | "light">;
  radius: Tokens<"sm" | "md" | "lg" | "round">;
  padding: Tokens<"sm" | "md" | "lg" | "xl">;
  animation: Tokens<"quick" | "standard" | "slow">;
  shadow: Tokens<"glow" | "levitate">;
};

type ThemeContextType = {
  theme: Theme;
};

export const ThemeContext = createContext<ThemeContextType | undefined>(
  undefined
);

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
