const STORAGE_KEY = "crdt-cursor-color";

// Distinct, saturated colors that stand out against the white page.
const COLORS = [
  "#dc2626", "#ea580c", "#d97706", "#16a34a", "#0d9488", "#0284c7",
  "#2563eb", "#4f46e5", "#7c3aed", "#c026d3", "#db2777", "#e11d48",
];

// A random caret color for this browser, kept so a person keeps the same color across visits.
export function getCursorColor(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && COLORS.includes(saved)) return saved;
  } catch {
    // Storage can be blocked (e.g. private browsing); fall through to a new color.
  }

  const color = COLORS[Math.floor(Math.random() * COLORS.length)];
  try {
    localStorage.setItem(STORAGE_KEY, color);
  } catch {
    // Not saved this time; a new color will be picked next visit.
  }
  return color;
}
