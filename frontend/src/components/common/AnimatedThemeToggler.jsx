import React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

/**
 * Animated Theme Toggler inspired by Magic UI
 * Features smooth rotating morph icons and radial circular view-transition expand effect
 */
export default function AnimatedThemeToggler({ className = "" }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`relative inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40 active:scale-95 ${
        isDark
          ? "bg-slate-900 border-slate-700 text-amber-400 hover:bg-slate-800 hover:border-slate-600 shadow-sm shadow-amber-500/10"
          : "bg-white border-[#E2E8F0] text-slate-700 hover:bg-slate-50 hover:text-slate-900 shadow-sm"
      } ${className}`}
    >
      <div className="relative w-4 h-4 flex items-center justify-center">
        {/* Sun Icon (Visible in Dark Mode) */}
        <Sun
          className={`w-4 h-4 text-amber-400 transition-all duration-300 absolute inset-0 ${
            isDark
              ? "rotate-0 scale-100 opacity-100"
              : "-rotate-90 scale-0 opacity-0"
          }`}
        />

        {/* Moon Icon (Visible in Light Mode) */}
        <Moon
          className={`w-4 h-4 text-slate-700 transition-all duration-300 absolute inset-0 ${
            isDark
              ? "rotate-90 scale-0 opacity-0"
              : "rotate-0 scale-100 opacity-100"
          }`}
        />
      </div>
      <span className="sr-only">Toggle theme</span>
    </button>
  );
}

