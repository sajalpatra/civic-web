"use client";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";
import { buttonClasses } from "@/components/ui/button";

interface DarkModeToggleProps {
  className?: string;
}

export default function DarkModeToggle({
  className = "",
}: DarkModeToggleProps) {
  const { isDarkMode, toggleDarkMode } = useTheme();
  const Icon = isDarkMode ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={toggleDarkMode}
      className={buttonClasses("ghost", "icon", className)}
      aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}
    >
      <Icon className="h-5 w-5" />
    </button>
  );
}
