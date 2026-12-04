"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export type HeaderTheme = "light" | "dark";

interface HeaderThemeContextValue {
  theme: HeaderTheme;
  setTheme: (theme: HeaderTheme) => void;
}

const HeaderThemeContext = createContext<HeaderThemeContextValue>({
  theme: "dark",
  setTheme: () => {},
});

export function HeaderThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<HeaderTheme>("dark");

  return (
    <HeaderThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </HeaderThemeContext.Provider>
  );
}

export const useHeaderTheme = () => useContext(HeaderThemeContext);
