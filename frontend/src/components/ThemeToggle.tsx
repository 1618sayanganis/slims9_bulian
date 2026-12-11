import { Sun, Moon, Palette } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { motion } from "framer-motion";

const themes = [
  { key: "color" as const, icon: Palette, label: "Color" },
  { key: "light" as const, icon: Sun, label: "Light" },
  { key: "dark" as const, icon: Moon, label: "Dark" },
];

const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex items-center bg-muted rounded-full p-1 gap-0.5">
      {themes.map(({ key, icon: Icon, label }) => (
        <button
          key={key}
          onClick={() => setTheme(key)}
          className="relative p-1.5 rounded-full transition-colors"
          aria-label={label}
          title={label}
        >
          {theme === key && (
            <motion.div
              layoutId="theme-indicator"
              className="absolute inset-0 bg-accent rounded-full"
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
            />
          )}
          <Icon size={14} className={`relative z-10 ${theme === key ? "text-accent-foreground" : "text-muted-foreground"}`} />
        </button>
      ))}
    </div>
  );
};

export default ThemeToggle;
